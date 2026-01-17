import { json } from '@sveltejs/kit';
import { sql } from '$lib/db.js';

export async function GET({ url }) {
	try {
		const period = url.searchParams.get('period') || 'today';
		const limit = parseInt(url.searchParams.get('limit') || '10');
		const userId = url.searchParams.get('userId');
		
		let periodName = '';
		let startDate = '';
		let endDate = '';
		
		const now = new Date();
		
		switch (period) {
			case 'today':
				startDate = endDate = now.toISOString().split('T')[0];
				periodName = 'Today';
				break;
				
			case 'week':
				const startOfWeek = new Date(now);
				startOfWeek.setDate(now.getDate() - now.getDay());
				const endOfWeek = new Date(startOfWeek);
				endOfWeek.setDate(startOfWeek.getDate() + 6);
				
				startDate = startOfWeek.toISOString().split('T')[0];
				endDate = endOfWeek.toISOString().split('T')[0];
				periodName = 'This Week';
				break;
				
			case 'month':
				const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
				const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
				
				startDate = startOfMonth.toISOString().split('T')[0];
				endDate = endOfMonth.toISOString().split('T')[0];
				periodName = 'This Month';
				break;
		}
		
		// Get all users with entries in the period
		const usersWithEntries = await sql`
			SELECT 
				u.id,
				u.username,
				u.display_name,
				u.profile_image,
				COUNT(te.id) as entry_count,
				AVG(
					(CASE WHEN te.day_level = 'high' THEN 3 WHEN te.day_level = 'medium' THEN 2 WHEN te.day_level = 'low' THEN 1 ELSE 0 END +
					 CASE WHEN te.recovery_level = 'high' THEN 3 WHEN te.recovery_level = 'medium' THEN 2 WHEN te.recovery_level = 'low' THEN 1 ELSE 0 END +
					 CASE WHEN te.productivity_level = 'high' THEN 3 WHEN te.productivity_level = 'medium' THEN 2 WHEN te.productivity_level = 'low' THEN 1 ELSE 0 END)
				) as avg_score,
				MAX(te.date) as last_entry_date
			FROM users u
			INNER JOIN tracker_entries te ON u.id = te.user_id
			WHERE te.date >= ${startDate} AND te.date <= ${endDate}
			GROUP BY u.id, u.username, u.display_name, u.profile_image
			HAVING COUNT(te.id) > 0
			ORDER BY avg_score DESC, entry_count DESC, last_entry_date DESC
			LIMIT ${limit}
		`;
		
		// Calculate ratings and ranks
		const leaderboard = usersWithEntries.map((user, index) => ({
			...user,
			rating: Math.round((user.avg_score / 9.0) * 5 * 100) / 100,
			rank: index + 1
		}));
		
		// Get current user's rank if requested
		let userRank = null;
		if (userId) {
			const allUsers = await sql`
				SELECT 
					u.id,
					u.username,
					u.display_name,
					u.profile_image,
					COUNT(te.id) as entry_count,
					AVG(
						(CASE WHEN te.day_level = 'high' THEN 3 WHEN te.day_level = 'medium' THEN 2 WHEN te.day_level = 'low' THEN 1 ELSE 0 END +
						 CASE WHEN te.recovery_level = 'high' THEN 3 WHEN te.recovery_level = 'medium' THEN 2 WHEN te.recovery_level = 'low' THEN 1 ELSE 0 END +
						 CASE WHEN te.productivity_level = 'high' THEN 3 WHEN te.productivity_level = 'medium' THEN 2 WHEN te.productivity_level = 'low' THEN 1 ELSE 0 END)
					) as avg_score,
					MAX(te.date) as last_entry_date
				FROM users u
				INNER JOIN tracker_entries te ON u.id = te.user_id
				WHERE te.date >= ${startDate} AND te.date <= ${endDate}
				GROUP BY u.id, u.username, u.display_name, u.profile_image
				HAVING COUNT(te.id) > 0
				ORDER BY avg_score DESC, entry_count DESC, last_entry_date DESC
			`;
			
			const userIndex = allUsers.findIndex(user => user.id == userId);
			if (userIndex !== -1) {
				const user = allUsers[userIndex];
				userRank = {
					...user,
					rating: Math.round((user.avg_score / 9.0) * 5 * 100) / 100,
					rank: userIndex + 1
				};
			}
		}
		
		// Get total number of active users
		const totalUsersResult = await sql`
			SELECT COUNT(DISTINCT u.id) as total
			FROM users u
			INNER JOIN tracker_entries te ON u.id = te.user_id
			WHERE te.date >= ${startDate} AND te.date <= ${endDate}
		`;
		
		const totalUsers = totalUsersResult[0]?.total || 0;
		
		return json({
			success: true,
			leaderboard: {
				period: period,
				period_name: periodName,
				users: leaderboard,
				total_users: parseInt(totalUsers),
				user_rank: userRank,
				generated_at: new Date().toISOString()
			}
		});
		
	} catch (error) {
		console.error('Leaderboard error:', error);
		return json({
			success: false,
			error: 'Failed to load leaderboard'
		}, { status: 500 });
	}
}