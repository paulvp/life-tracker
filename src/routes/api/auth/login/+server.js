import { json } from '@sveltejs/kit';
import { sql } from '$lib/db.js';

export async function POST({ request }) {
	try {
		const { username } = await request.json();
		
		if (!username || !username.trim()) {
			return json({ 
				success: false, 
				error: 'Username is required' 
			}, { status: 400 });
		}
		
		// Find user by username
		const users = await sql`
			SELECT id, username, email, display_name, profile_image, created_at
			FROM users 
			WHERE username = ${username.trim()}
		`;
		
		if (users.length === 0) {
			return json({ 
				success: false, 
				error: 'User not found. Please sign up first.' 
			}, { status: 404 });
		}
		
		const user = users[0];
		
		// Update last login
		await sql`
			UPDATE users 
			SET last_login = CURRENT_TIMESTAMP 
			WHERE id = ${user.id}
		`;
		
		return json({ 
			success: true, 
			user: {
				id: user.id,
				username: user.username,
				email: user.email,
				displayName: user.display_name,
				profileImage: user.profile_image
			}
		});
		
	} catch (error) {
		console.error('Login error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}
