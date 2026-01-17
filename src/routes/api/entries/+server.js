import { json } from '@sveltejs/kit';
import { sql } from '$lib/db.js';
import { checkAchievements } from '$lib/achievementChecker.js';

// @ts-ignore
export async function GET({ url }) {
	try {
		const userId = url.searchParams.get('userId');
		const startDate = url.searchParams.get('startDate');
		const endDate = url.searchParams.get('endDate');
		
		if (!userId) {
			return json({ 
				success: false, 
				error: 'userId is required' 
			}, { status: 400 });
		}
		
		let query = sql`
			SELECT * FROM tracker_entries 
			WHERE user_id = ${userId}
		`;
		
		if (startDate && endDate) {
			query = sql`
				SELECT * FROM tracker_entries 
				WHERE user_id = ${userId} 
				AND date >= ${startDate} 
				AND date <= ${endDate}
				ORDER BY date DESC
			`;
		} else {
			query = sql`
				SELECT * FROM tracker_entries 
				WHERE user_id = ${userId}
				ORDER BY date DESC
			`;
		}
		
		const entries = await query;
		
		return json({ 
			success: true, 
			entries 
		});
		
	} catch (error) {
		console.error('Get entries error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}

// @ts-ignore
export async function POST({ request }) {
	try {
		const { userId, date, dayLevel, recoveryLevel, productivityLevel, notes } = await request.json();
		
		// Validate input
		if (!userId || !date) {
			return json({ 
				success: false, 
				error: 'userId and date are required' 
			}, { status: 400 });
		}
		
		const validLevels = ['low', 'medium', 'high'];
		if (dayLevel && !validLevels.includes(dayLevel)) {
			return json({ 
				success: false, 
				error: 'Invalid dayLevel' 
			}, { status: 400 });
		}
		
		// Insert or update entry
		const result = await sql`
			INSERT INTO tracker_entries (user_id, date, day_level, recovery_level, productivity_level, notes)
			VALUES (${userId}, ${date}, ${dayLevel}, ${recoveryLevel}, ${productivityLevel}, ${notes || null})
			ON CONFLICT (user_id, date) 
			DO UPDATE SET 
				day_level = EXCLUDED.day_level,
				recovery_level = EXCLUDED.recovery_level,
				productivity_level = EXCLUDED.productivity_level,
				notes = EXCLUDED.notes,
				updated_at = CURRENT_TIMESTAMP
			RETURNING *
		`;
		
		// Update user stats
		await updateUserStatsAfterEntry(userId);
		
		// Check for new achievements
		const newAchievements = await checkAchievements(userId);
		
		return json({ 
			success: true, 
			entry: result[0],
			newAchievements: newAchievements.length > 0 ? newAchievements : undefined
		});
		
	} catch (error) {
		console.error('Create entry error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}

// @ts-ignore
export async function DELETE({ url }) {
	try {
		const userId = url.searchParams.get('userId');
		const date = url.searchParams.get('date');
		
		if (!userId || !date) {
			return json({ 
				success: false, 
				error: 'userId and date are required' 
			}, { status: 400 });
		}
		
		await sql`
			DELETE FROM tracker_entries 
			WHERE user_id = ${userId} AND date = ${date}
		`;
		
		// Update user stats
		await updateUserStatsAfterEntry(userId);
		
		return json({ 
			success: true 
		});
		
	} catch (error) {
		console.error('Delete entry error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}

/**
 * @param {number} userId
 * @returns {Promise<void>}
 */
async function updateUserStatsAfterEntry(userId) {
	try {
		// Get all entries for user
		const entries = await sql`
			SELECT * FROM tracker_entries 
			WHERE user_id = ${userId}
			ORDER BY date ASC
		`;
		
		const totalEntries = entries.length;
		let totalPoints = 0;
		let currentStreak = 0;
		let longestStreak = 0;
		let tempStreak = 0;
		
		// Calculate points and streaks
		const today = new Date();
		let lastDate = null;
		
		for (const entry of entries) {
			const entryDate = new Date(entry.date);
			
			// Calculate points (low=1, medium=2, high=3 for each tracker)
			const dayPoints = getLevelPoints(entry.day_level);
			const recoveryPoints = getLevelPoints(entry.recovery_level);
			const productivityPoints = getLevelPoints(entry.productivity_level);
			totalPoints += dayPoints + recoveryPoints + productivityPoints;
			
			// Calculate streaks
			if (lastDate) {
				const dayDiff = Math.floor((entryDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
				if (dayDiff === 1) {
					tempStreak++;
				} else {
					longestStreak = Math.max(longestStreak, tempStreak);
					tempStreak = 1;
				}
			} else {
				tempStreak = 1;
			}
			
			lastDate = entryDate;
		}
		
		// Final streak check
		longestStreak = Math.max(longestStreak, tempStreak);
		
		// Current streak (from most recent entry to today)
		if (entries.length > 0) {
			const lastEntry = entries[entries.length - 1];
			const lastEntryDate = new Date(lastEntry.date);
			const daysSinceLastEntry = Math.floor((today.getTime() - lastEntryDate.getTime()) / (1000 * 60 * 60 * 24));
			
			if (daysSinceLastEntry <= 1) {
				currentStreak = tempStreak;
			} else {
				currentStreak = 0;
			}
		}
		
		// Calculate level (every 100 points = 1 level)
		const level = Math.floor(totalPoints / 100) + 1;
		
		// Update user stats
		await sql`
			UPDATE user_stats 
			SET total_points = ${totalPoints},
				current_streak = ${currentStreak},
				longest_streak = ${longestStreak},
				level = ${level},
				total_entries = ${totalEntries},
				updated_at = CURRENT_TIMESTAMP
			WHERE user_id = ${userId}
		`;
		
	} catch (error) {
		console.error('Update stats error:', error);
	}
}

/**
 * @param {string} level
 * @returns {number}
 */
function getLevelPoints(level) {
	switch (level) {
		case 'low': return 1;
		case 'medium': return 2;
		case 'high': return 3;
		default: return 0;
	}
}