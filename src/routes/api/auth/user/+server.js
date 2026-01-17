import { json } from '@sveltejs/kit';
import { sql, getUserByUsername, createUser } from '$lib/db.js';

// @ts-ignore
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
		
		// Check if user exists
		let user = await getUserByUsername(username);
		
		if (!user) {
			// Check if username is available
			const existingUser = await sql`
				SELECT id FROM users WHERE username = ${username} OR email = ${email}
			`;
			
			if (existingUser.length > 0) {
				return json({ 
					success: false, 
					error: 'Username or email already exists' 
				}, { status: 409 });
			}
			
			// Create new user
			user = await createUser(username, email);
		} else {
			// Update last login
			await sql`
				UPDATE users 
				SET last_login = CURRENT_TIMESTAMP 
				WHERE id = ${user.id}
			`;
		}
		
		return json({ 
			success: true, 
			user: {
				id: user.id,
				username: user.username,
				email: user.email
			}
		});
		
	} catch (error) {
		console.error('Auth error:', error);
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