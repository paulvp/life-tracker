import { initializeDatabase } from '$lib/db.js';

export async function load() {
	try {
		await initializeDatabase();
		return {
			success: true
		};
	} catch (error) {
		console.error('Database initialization error:', error);
		return {
			success: false,
			error: error instanceof Error ? error.message : 'Unknown error'
		};
	}
}