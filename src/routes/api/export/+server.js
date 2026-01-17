import { json } from '@sveltejs/kit';
import { sql } from '$lib/db.js';

export async function GET({ url }) {
	try {
		const userId = url.searchParams.get('userId');
		const format = url.searchParams.get('format') || 'json';
		const startDate = url.searchParams.get('startDate');
		const endDate = url.searchParams.get('endDate');
		const includeAchievements = url.searchParams.get('includeAchievements') === 'true';
		const includeStats = url.searchParams.get('includeStats') === 'true';
		
		if (!userId) {
			return json({ 
				success: false, 
				error: 'userId is required' 
			}, { status: 400 });
		}
		
		// Get user info
		const user = await sql`
			SELECT username, email, created_at FROM users WHERE id = ${userId}
		`;
		
		if (user.length === 0) {
			return json({ 
				success: false, 
				error: 'User not found' 
			}, { status: 404 });
		}
		
		// Get entries with proper date filtering
		let entries;
		if (startDate && endDate) {
			entries = await sql`
				SELECT date, day_level, recovery_level, productivity_level, notes, created_at, updated_at
				FROM tracker_entries 
				WHERE user_id = ${userId} AND date >= ${startDate} AND date <= ${endDate}
				ORDER BY date ASC
			`;
		} else {
			entries = await sql`
				SELECT date, day_level, recovery_level, productivity_level, notes, created_at, updated_at
				FROM tracker_entries 
				WHERE user_id = ${userId}
				ORDER BY date ASC
			`;
		}
		
		// Get achievements if requested
		let achievements = [];
		if (includeAchievements) {
			achievements = await sql`
				SELECT achievement_id, unlocked_at 
				FROM user_achievements 
				WHERE user_id = ${userId}
				ORDER BY unlocked_at ASC
			`;
		}
		
		// Get stats if requested
		let stats = null;
		if (includeStats) {
			const statsResult = await sql`
				SELECT * FROM user_stats WHERE user_id = ${userId}
			`;
			stats = statsResult[0] || null;
		}
		
		// Prepare export data
		const exportData = {
			user: {
				username: user[0].username,
				email: user[0].email,
				created_at: user[0].created_at
			},
			entries: entries.map(entry => ({
				date: entry.date,
				day_level: entry.day_level,
				recovery_level: entry.recovery_level,
				productivity_level: entry.productivity_level,
				notes: entry.notes,
				created_at: entry.created_at,
				updated_at: entry.updated_at
			})),
			export_info: {
				exported_at: new Date().toISOString(),
				format: format,
				total_entries: entries.length,
				date_range: {
					start: startDate || 'all',
					end: endDate || 'all'
				}
			}
		};
		
		if (includeAchievements) {
			exportData.achievements = achievements;
		}
		
		if (includeStats) {
			exportData.stats = stats;
		}
		
		// Format based on requested format
		switch (format.toLowerCase()) {
			case 'csv':
				return new Response(convertToCSV(entries), {
					headers: {
						'Content-Type': 'text/csv',
						'Content-Disposition': `attachment; filename="life-tracker-export-${userId}-${new Date().toISOString().split('T')[0]}.csv"`
					}
				});
				
			case 'json':
			default:
				return new Response(JSON.stringify(exportData, null, 2), {
					headers: {
						'Content-Type': 'application/json',
						'Content-Disposition': `attachment; filename="life-tracker-export-${userId}-${new Date().toISOString().split('T')[0]}.json"`
					}
				});
		}
		
	} catch (error) {
		console.error('Export error:', error);
		return json({ 
			success: false, 
			error: 'Export failed' 
		}, { status: 500 });
	}
}

function convertToCSV(entries) {
	if (entries.length === 0) {
		return 'No data to export';
	}
	
	// CSV headers
	const headers = ['Date', 'Day Level', 'Recovery Level', 'Productivity Level', 'Notes', 'Created At', 'Updated At'];
	
	// Convert entries to CSV rows
	const rows = entries.map(entry => [
		entry.date,
		entry.day_level || '',
		entry.recovery_level || '',
		entry.productivity_level || '',
		entry.notes ? `"${entry.notes.replace(/"/g, '""')}"` : '', // Escape quotes in notes
		entry.created_at,
		entry.updated_at
	]);
	
	// Combine headers and rows
	const csvContent = [headers, ...rows]
		.map(row => row.join(','))
		.join('\n');
	
	return csvContent;
}