import { json } from '@sveltejs/kit';
import { sql } from '$lib/db.js';

export async function POST() {
	try {
		// Add new columns to users table if they don't exist
		await sql`
			ALTER TABLE users 
			ADD COLUMN IF NOT EXISTS display_name VARCHAR(50),
			ADD COLUMN IF NOT EXISTS profile_image TEXT,
			ADD COLUMN IF NOT EXISTS last_login TIMESTAMP
		`;
		
		console.log('Database migration completed successfully');
		
		return json({ 
			success: true, 
			message: 'Database migration completed' 
		});
		
	} catch (error) {
		console.error('Migration error:', error);
		return json({ 
			success: false, 
			error: 'Migration failed: ' + error.message 
		}, { status: 500 });
	}
}