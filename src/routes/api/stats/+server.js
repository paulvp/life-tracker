import { json } from '@sveltejs/kit';
import { sql, getUserStats } from '$lib/db.js';

export async function GET({ url }) {
	try {
		const userId = url.searchParams.get('userId');
		
		if (!userId) {
			return json({ 
				success: false, 
				error: 'userId is required' 
			}, { status: 400 });
		}
		
		// Get user stats
		const stats = await getUserStats(userId);
		
		if (!stats) {
			return json({ 
				success: false, 
				error: 'User not found' 
			}, { status: 404 });
		}
		
		// Get additional analytics
		const entries = await sql`
			SELECT 
				COUNT(*) as total_entries,
				COUNT(CASE WHEN day_level = 'high' THEN 1 END) as high_days,
				COUNT(CASE WHEN day_level = 'medium' THEN 1 END) as medium_days,
				COUNT(CASE WHEN day_level = 'low' THEN 1 END) as low_days,
				AVG(CASE 
					WHEN day_level = 'high' THEN 3 
					WHEN day_level = 'medium' THEN 2 
					WHEN day_level = 'low' THEN 1 
					ELSE 0 
				END) as avg_day_level
			FROM tracker_entries 
			WHERE user_id = ${userId}
		`;
		
		const analytics = entries[0] || {
			total_entries: 0,
			high_days: 0,
			medium_days: 0,
			low_days: 0,
			avg_day_level: 0
		};
		
		return json({ 
			success: true, 
			stats: {
				...stats,
				analytics: {
					total_entries: parseInt(analytics.total_entries),
					high_days: parseInt(analytics.high_days),
					medium_days: parseInt(analytics.medium_days),
					low_days: parseInt(analytics.low_days),
					avg_day_level: parseFloat(analytics.avg_day_level) || 0
				}
			}
		});
		
	} catch (error) {
		console.error('Get stats error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}