import { neon } from '@neondatabase/serverless';
import { DATABASE_URL } from './env.js';

if (!DATABASE_URL) {
	throw new Error('DATABASE_URL environment variable is not set');
}

export const sql = neon(DATABASE_URL);

// Initialize database tables
export async function initializeDatabase() {
	try {
		// Create users table
		await sql`
			CREATE TABLE IF NOT EXISTS users (
				id SERIAL PRIMARY KEY,
				username VARCHAR(20) UNIQUE NOT NULL,
				email VARCHAR(255) UNIQUE NOT NULL,
				display_name VARCHAR(50),
				profile_image TEXT,
				last_login TIMESTAMP,
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
			)
		`;

		// Create tracker_entries table
		await sql`
			CREATE TABLE IF NOT EXISTS tracker_entries (
				id SERIAL PRIMARY KEY,
				user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
				date DATE NOT NULL,
				day_level VARCHAR(10) CHECK (day_level IN ('low', 'medium', 'high')),
				recovery_level VARCHAR(10) CHECK (recovery_level IN ('low', 'medium', 'high')),
				productivity_level VARCHAR(10) CHECK (productivity_level IN ('low', 'medium', 'high')),
				notes TEXT,
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				UNIQUE(user_id, date)
			)
		`;

		// Create user_achievements table
		await sql`
			CREATE TABLE IF NOT EXISTS user_achievements (
				id SERIAL PRIMARY KEY,
				user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
				achievement_id VARCHAR(50) NOT NULL,
				unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				UNIQUE(user_id, achievement_id)
			)
		`;

		// Create user_stats table
		await sql`
			CREATE TABLE IF NOT EXISTS user_stats (
				id SERIAL PRIMARY KEY,
				user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
				total_points INTEGER DEFAULT 0,
				current_streak INTEGER DEFAULT 0,
				longest_streak INTEGER DEFAULT 0,
				level INTEGER DEFAULT 1,
				total_entries INTEGER DEFAULT 0,
				updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
			)
		`;

		// Create character_stats table
		await sql`
			CREATE TABLE IF NOT EXISTS character_stats (
				id SERIAL PRIMARY KEY,
				user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
				display_name VARCHAR(20) UNIQUE NOT NULL,
				health INTEGER DEFAULT 100 CHECK (health >= 0 AND health <= 100),
				mood INTEGER DEFAULT 100 CHECK (mood >= 0 AND mood <= 100),
				energy INTEGER DEFAULT 100 CHECK (energy >= 0 AND energy <= 100),
				last_entry_date DATE,
				updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
			)
		`;

		console.log('Database initialized successfully');
		return true;
	} catch (error) {
		console.error('Database initialization error:', error);
		throw error;
	}
}

// Helper functions for common database operations

/**
 * @param {string} username
 * @returns {Promise<any>}
 */
export async function getUserByUsername(username) {
	const result = await sql`
		SELECT * FROM users WHERE username = ${username}
	`;
	return result[0] || null;
}

/**
 * @param {string} username
 * @param {string} email
 * @returns {Promise<any>}
 */
export async function createUser(username, email) {
	const result = await sql`
		INSERT INTO users (username, email)
		VALUES (${username}, ${email})
		RETURNING *
	`;
	
	// Initialize user stats
	await sql`
		INSERT INTO user_stats (user_id)
		VALUES (${result[0].id})
	`;
	
	return result[0];
}

/**
 * @param {number} userId
 * @returns {Promise<any>}
 */
export async function getUserStats(userId) {
	const result = await sql`
		SELECT * FROM user_stats WHERE user_id = ${userId}
	`;
	return result[0] || null;
}

/**
 * @param {number} userId
 * @param {any} stats
 * @returns {Promise<void>}
 */
export async function updateUserStats(userId, stats) {
	await sql`
		UPDATE user_stats 
		SET total_points = ${stats.total_points},
			current_streak = ${stats.current_streak},
			longest_streak = ${stats.longest_streak},
			level = ${stats.level},
			total_entries = ${stats.total_entries},
			updated_at = CURRENT_TIMESTAMP
		WHERE user_id = ${userId}
	`;
}