import { json } from '@sveltejs/kit';
import { sql } from '$lib/db.js';

export async function POST({ request }) {
	try {
		const { username, email } = await request.json();
		
		// Validate input
		if (!username || !email) {
			return json({ 
				success: false, 
				error: 'Username and email are required' 
			}, { status: 400 });
		}
		
		// Validate username format
		const usernameValidation = validateUsername(username);
		if (!usernameValidation.valid) {
			return json({ 
				success: false, 
				error: usernameValidation.error 
			}, { status: 400 });
		}
		
		// Validate email format
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			return json({ 
				success: false, 
				error: 'Invalid email format' 
			}, { status: 400 });
		}
		
		// Check if username or email already exists
		const existingUsers = await sql`
			SELECT id, username, email 
			FROM users 
			WHERE username = ${username.trim()} OR email = ${email.trim()}
		`;
		
		if (existingUsers.length > 0) {
			const existing = existingUsers[0];
			if (existing.username === username.trim()) {
				return json({ 
					success: false, 
					error: 'Username already taken' 
				}, { status: 409 });
			} else {
				return json({ 
					success: false, 
					error: 'Email already registered' 
				}, { status: 409 });
			}
		}
		
		// Create new user
		const newUsers = await sql`
			INSERT INTO users (username, email, last_login)
			VALUES (${username.trim()}, ${email.trim()}, CURRENT_TIMESTAMP)
			RETURNING id, username, email, display_name, profile_image
		`;
		
		const user = newUsers[0];
		
		// Initialize user stats
		await sql`
			INSERT INTO user_stats (user_id)
			VALUES (${user.id})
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
		console.error('Signup error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}

/**
 * @param {string} username
 * @returns {{valid: boolean, error?: string}}
 */
function validateUsername(username) {
	// Check length
	if (username.length < 3 || username.length > 20) {
		return { valid: false, error: 'Username must be 3-20 characters' };
	}
	
	// Check starts with letter
	if (!/^[a-zA-Z]/.test(username)) {
		return { valid: false, error: 'Username must start with a letter' };
	}
	
	// Check only latin + numbers + underscore
	if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(username)) {
		return { valid: false, error: 'Only letters, numbers, and underscore allowed' };
	}
	
	return { valid: true };
}
