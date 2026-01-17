import { json } from '@sveltejs/kit';
import { initializeDatabase } from '$lib/db.js';

export async function POST() {
	try {
		await initializeDatabase();
		return json({ 
			success: true,
			message: 'Database initialized successfully'
		});
	} catch (error) {
		console.error('Database initialization error:', error);
		return json({ 
			success: false, 
			error: error instanceof Error ? error.message : 'Unknown error'
		}, { status: 500 });
	}
}