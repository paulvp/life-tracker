import { json } from '@sveltejs/kit';
import { sql } from '$lib/db.js';

export async function GET({ url }) {
	try {
		const userId = url.searchParams.get('userId');
		
		if (!userId) {
			return json({ 
				success: false, 
				error: 'userId is required' 
			}, { status: 400 });
		}
		
		const achievements = await sql`
			SELECT * FROM user_achievements 
			WHERE user_id = ${userId}
			ORDER BY unlocked_at DESC
		`;
		
		return json({ 
			success: true, 
			achievements 
		});
		
	} catch (error) {
		console.error('Get achievements error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}

export async function POST({ request }) {
	try {
		const { userId, achievementId } = await request.json();
		
		if (!userId || !achievementId) {
			return json({ 
				success: false, 
				error: 'userId and achievementId are required' 
			}, { status: 400 });
		}
		
		// Check if achievement already exists
		const existing = await sql`
			SELECT id FROM user_achievements 
			WHERE user_id = ${userId} AND achievement_id = ${achievementId}
		`;
		
		if (existing.length > 0) {
			return json({ 
				success: false, 
				error: 'Achievement already unlocked' 
			}, { status: 409 });
		}
		
		// Insert new achievement
		const result = await sql`
			INSERT INTO user_achievements (user_id, achievement_id)
			VALUES (${userId}, ${achievementId})
			RETURNING *
		`;
		
		return json({ 
			success: true, 
			achievement: result[0] 
		});
		
	} catch (error) {
		console.error('Create achievement error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}