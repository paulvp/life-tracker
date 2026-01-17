import { sql } from './db.js';

// Achievement definitions
export const ACHIEVEMENTS = {
	'first-step': {
		id: 'first-step',
		name: '🔥 First Step',
		description: 'Make your first entry',
		points: 50,
		condition: (/** @type {any} */ stats) => stats.total_entries >= 1
	},
	'week-warrior': {
		id: 'week-warrior',
		name: '⚡ Week Warrior',
		description: '7 days streak',
		points: 150,
		condition: (/** @type {any} */ stats) => stats.current_streak >= 7
	},
	'month-master': {
		id: 'month-master',
		name: '💪 Month Master',
		description: '30 days streak',
		points: 500,
		condition: (/** @type {any} */ stats) => stats.current_streak >= 30
	},
	'century': {
		id: 'century',
		name: '🎯 Century',
		description: '100 total entries',
		points: 300,
		condition: (/** @type {any} */ stats) => stats.total_entries >= 100
	},
	'year-legend': {
		id: 'year-legend',
		name: '🌟 Year Legend',
		description: '365 days streak',
		points: 2000,
		condition: (/** @type {any} */ stats) => stats.current_streak >= 365
	},
	'level-5': {
		id: 'level-5',
		name: '🚀 Level 5',
		description: 'Reach level 5',
		points: 250,
		condition: (/** @type {any} */ stats) => stats.level >= 5
	},
	'level-10': {
		id: 'level-10',
		name: '👑 Level 10',
		description: 'Reach level 10',
		points: 1000,
		condition: (/** @type {any} */ stats) => stats.level >= 10
	},
	'excellence': {
		id: 'excellence',
		name: '💎 Excellence',
		description: '90% average for a month',
		points: 400,
		// @ts-ignore
		condition: async (/** @type {any} */ stats, /** @type {number} */ userId) => {
			// Check monthly average
			const now = new Date();
			const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
			const startDateStr = startOfMonth.toISOString().split('T')[0];
			const endDateStr = now.toISOString().split('T')[0];
			
			const result = await sql`
				SELECT AVG(
					(CASE WHEN day_level = 'high' THEN 3 WHEN day_level = 'medium' THEN 2 WHEN day_level = 'low' THEN 1 ELSE 0 END +
					 CASE WHEN recovery_level = 'high' THEN 3 WHEN recovery_level = 'medium' THEN 2 WHEN recovery_level = 'low' THEN 1 ELSE 0 END +
					 CASE WHEN productivity_level = 'high' THEN 3 WHEN productivity_level = 'medium' THEN 2 WHEN productivity_level = 'low' THEN 1 ELSE 0 END) / 3.0
				) as avg_score
				FROM tracker_entries 
				WHERE user_id = ${userId} 
				AND date >= ${startDateStr} 
				AND date <= ${endDateStr}
			`;
			
			const avgScore = parseFloat(result[0]?.avg_score) || 0;
			return (avgScore / 3.0) * 100 >= 90; // Convert to percentage
		}
	},
	'perfectionist': {
		id: 'perfectionist',
		name: '🏅 Perfectionist',
		description: '7 consecutive days with 100% (all "high")',
		points: 800,
		// @ts-ignore
		condition: async (/** @type {any} */ stats, /** @type {number} */ userId) => {
			// Check for 7 consecutive days with all "high"
			const entries = await sql`
				SELECT date, day_level, recovery_level, productivity_level
				FROM tracker_entries 
				WHERE user_id = ${userId}
				ORDER BY date DESC
				LIMIT 7
			`;
			
			if (entries.length < 7) return false;
			
			return entries.every(entry => 
				entry.day_level === 'high' && 
				entry.recovery_level === 'high' && 
				entry.productivity_level === 'high'
			);
		}
	},
	'5k-club': {
		id: '5k-club',
		name: '⭐ 5K Club',
		description: 'Earn 5000 XP',
		points: 0, // Special reward: theme unlock
		condition: (/** @type {any} */ stats) => stats.total_points >= 5000
	}
};

/**
 * @param {number} userId
 * @returns {Promise<any[]>}
 */
export async function checkAchievements(userId) {
	try {
		// Get user stats
		const statsResult = await sql`
			SELECT * FROM user_stats WHERE user_id = ${userId}
		`;
		
		if (statsResult.length === 0) return [];
		
		const stats = statsResult[0];
		const newAchievements = [];
		
		// Get already unlocked achievements
		const unlockedResult = await sql`
			SELECT achievement_id FROM user_achievements WHERE user_id = ${userId}
		`;
		const unlockedIds = unlockedResult.map(a => a.achievement_id);
		
		// Check each achievement
		for (const [achievementId, achievement] of Object.entries(ACHIEVEMENTS)) {
			// Skip if already unlocked
			if (unlockedIds.includes(achievementId)) continue;
			
			let conditionMet = false;
			
			// Check condition (some are async)
			if (typeof achievement.condition === 'function') {
				const result = achievement.condition(stats, userId);
				if (result instanceof Promise) {
					conditionMet = await result;
				} else {
					conditionMet = result;
				}
			}
			
			if (conditionMet) {
				// Unlock achievement
				await unlockAchievement(userId, achievementId);
				newAchievements.push(achievement);
			}
		}
		
		return newAchievements;
		
	} catch (error) {
		console.error('Check achievements error:', error);
		return [];
	}
}

/**
 * @param {number} userId
 * @param {string} achievementId
 * @returns {Promise<boolean>}
 */
export async function unlockAchievement(userId, achievementId) {
	try {
		// Insert achievement
		await sql`
			INSERT INTO user_achievements (user_id, achievement_id)
			VALUES (${userId}, ${achievementId})
			ON CONFLICT (user_id, achievement_id) DO NOTHING
		`;
		
		// Add points to user stats (if achievement has points)
		// @ts-ignore
		const achievement = ACHIEVEMENTS[achievementId];
		if (achievement && achievement.points > 0) {
			await sql`
				UPDATE user_stats 
				SET total_points = total_points + ${achievement.points},
					updated_at = CURRENT_TIMESTAMP
				WHERE user_id = ${userId}
			`;
		}
		
		console.log(`Achievement unlocked: ${achievementId} for user ${userId}`);
		return true;
		
	} catch (error) {
		console.error('Unlock achievement error:', error);
		return false;
	}
}

/**
 * @param {number} userId
 * @returns {Promise<any[]>}
 */
export async function getUserAchievements(userId) {
	try {
		const result = await sql`
			SELECT ua.*, ua.unlocked_at
			FROM user_achievements ua
			WHERE ua.user_id = ${userId}
			ORDER BY ua.unlocked_at DESC
		`;
		
		return result.map(ua => {
			// @ts-ignore
			const achievement = ACHIEVEMENTS[ua.achievement_id];
			return {
				...achievement,
				unlocked_at: ua.unlocked_at
			};
		});
		
	} catch (error) {
		console.error('Get user achievements error:', error);
		return [];
	}
}