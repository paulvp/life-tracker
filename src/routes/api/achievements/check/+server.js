import { json } from '@sveltejs/kit';
import { checkAchievements } from '$lib/achievementChecker.js';

export async function POST({ request }) {
	try {
		const { userId } = await request.json();
		
		if (!userId) {
			return json({ 
				success: false, 
				error: 'userId is required' 
			}, { status: 400 });
		}
		
		const newAchievements = await checkAchievements(userId);
		
		return json({ 
			success: true, 
			newAchievements 
		});
		
	} catch (error) {
		console.error('Check achievements error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}