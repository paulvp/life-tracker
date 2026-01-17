import { json } from '@sveltejs/kit';
import { sql } from '$lib/db.js';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function GET({ url }) {
	try {
		const userId = url.searchParams.get('userId');
		
		if (!userId) {
			return json({ 
				success: false, 
				error: 'userId is required' 
			}, { status: 400 });
		}
		
		// Get user profile with stats
		const userQuery = await sql`
			SELECT 
				u.*,
				COALESCE(s.level, 1) as level,
				COALESCE(s.total_points, 0) as total_points,
				COALESCE(s.total_entries, 0) as total_entries,
				COALESCE(s.current_streak, 0) as current_streak,
				COALESCE(s.longest_streak, 0) as longest_streak,
				COALESCE(achievement_count.count, 0) as achievements_count
			FROM users u
			LEFT JOIN user_stats s ON u.id = s.user_id
			LEFT JOIN (
				SELECT user_id, COUNT(*) as count 
				FROM user_achievements 
				GROUP BY user_id
			) achievement_count ON u.id = achievement_count.user_id
			WHERE u.id = ${userId}
		`;
		
		if (userQuery.length === 0) {
			return json({ 
				success: false, 
				error: 'User not found' 
			}, { status: 404 });
		}
		
		const user = userQuery[0];
		
		// Calculate rating based on recent performance
		const recentEntries = await sql`
			SELECT day_level, recovery_level, productivity_level
			FROM tracker_entries 
			WHERE user_id = ${userId}
			ORDER BY date DESC
			LIMIT 30
		`;
		
		let rating = 0;
		if (recentEntries.length > 0) {
			const levelToNumber = (level) => {
				switch (level) {
					case 'low': return 1;
					case 'medium': return 2;
					case 'high': return 3;
					default: return 0;
				}
			};
			
			const totalScore = recentEntries.reduce((sum, entry) => {
				return sum + levelToNumber(entry.day_level) + levelToNumber(entry.recovery_level) + levelToNumber(entry.productivity_level);
			}, 0);
			const maxPossibleScore = recentEntries.length * 9; // 3 levels * 3 categories
			rating = (totalScore / maxPossibleScore) * 5; // Convert to 5-star rating
		}
		
		const profile = {
			...user,
			rating: rating
		};
		
		return json({ 
			success: true, 
			profile 
		});
		
	} catch (error) {
		console.error('Get profile error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}

export async function POST({ request }) {
	try {
		const formData = await request.formData();
		const userId = formData.get('userId');
		const displayName = formData.get('displayName');
		const profileImage = formData.get('profileImage');
		
		if (!userId) {
			return json({ 
				success: false, 
				error: 'userId is required' 
			}, { status: 400 });
		}
		
		// Validate display name
		if (displayName && (displayName.length < 1 || displayName.length > 50)) {
			return json({ 
				success: false, 
				error: 'Display name must be 1-50 characters' 
			}, { status: 400 });
		}
		
		let profileImagePath = null;
		
		// Handle profile image upload
		if (profileImage && profileImage.size > 0) {
			// Validate file size (5MB limit)
			if (profileImage.size > 5 * 1024 * 1024) {
				return json({ 
					success: false, 
					error: 'Image must be smaller than 5MB' 
				}, { status: 400 });
			}
			
			// Validate file type
			if (!profileImage.type.startsWith('image/')) {
				return json({ 
					success: false, 
					error: 'File must be an image' 
				}, { status: 400 });
			}
			
			// Create uploads directory if it doesn't exist
			const uploadsDir = join(process.cwd(), 'static', 'uploads', 'profiles');
			if (!existsSync(uploadsDir)) {
				await mkdir(uploadsDir, { recursive: true });
			}
			
			// Generate unique filename
			const timestamp = Date.now();
			const extension = profileImage.name.split('.').pop();
			const filename = `${userId}_${timestamp}.${extension}`;
			const filepath = join(uploadsDir, filename);
			
			// Save file
			const buffer = Buffer.from(await profileImage.arrayBuffer());
			await writeFile(filepath, buffer);
			
			profileImagePath = `/uploads/profiles/${filename}`;
		}
		
		// Update user profile
		const updateData = {};
		if (displayName !== null && displayName !== undefined) {
			updateData.display_name = displayName.trim();
		}
		if (profileImagePath) {
			updateData.profile_image = profileImagePath;
		}
		
		if (Object.keys(updateData).length > 0) {
			// Update user profile using proper Neon SQL syntax
			if (updateData.display_name !== undefined && updateData.profile_image !== undefined) {
				await sql`
					UPDATE users 
					SET display_name = ${updateData.display_name}, profile_image = ${updateData.profile_image}
					WHERE id = ${userId}
				`;
			} else if (updateData.display_name !== undefined) {
				await sql`
					UPDATE users 
					SET display_name = ${updateData.display_name}
					WHERE id = ${userId}
				`;
			} else if (updateData.profile_image !== undefined) {
				await sql`
					UPDATE users 
					SET profile_image = ${updateData.profile_image}
					WHERE id = ${userId}
				`;
			}
		}
		
		// Get updated profile
		const updatedUser = await sql`
			SELECT 
				u.*,
				COALESCE(s.level, 1) as level,
				COALESCE(s.total_points, 0) as total_points,
				COALESCE(s.total_entries, 0) as total_entries,
				COALESCE(s.current_streak, 0) as current_streak,
				COALESCE(s.longest_streak, 0) as longest_streak,
				COALESCE(achievement_count.count, 0) as achievements_count
			FROM users u
			LEFT JOIN user_stats s ON u.id = s.user_id
			LEFT JOIN (
				SELECT user_id, COUNT(*) as count 
				FROM user_achievements 
				GROUP BY user_id
			) achievement_count ON u.id = achievement_count.user_id
			WHERE u.id = ${userId}
		`;
		
		// Calculate rating
		const recentEntries = await sql`
			SELECT day_level, recovery_level, productivity_level
			FROM tracker_entries 
			WHERE user_id = ${userId}
			ORDER BY date DESC
			LIMIT 30
		`;
		
		let rating = 0;
		if (recentEntries.length > 0) {
			const levelToNumber = (level) => {
				switch (level) {
					case 'low': return 1;
					case 'medium': return 2;
					case 'high': return 3;
					default: return 0;
				}
			};
			
			const totalScore = recentEntries.reduce((sum, entry) => {
				return sum + levelToNumber(entry.day_level) + levelToNumber(entry.recovery_level) + levelToNumber(entry.productivity_level);
			}, 0);
			const maxPossibleScore = recentEntries.length * 9;
			rating = (totalScore / maxPossibleScore) * 5;
		}
		
		const profile = {
			...updatedUser[0],
			rating: rating
		};
		
		return json({ 
			success: true, 
			profile 
		});
		
	} catch (error) {
		console.error('Update profile error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}