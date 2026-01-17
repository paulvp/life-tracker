// @ts-nocheck
import { json } from '@sveltejs/kit';
import { sql } from '$lib/db.js';

export async function GET({ url }) {
	try {
		const userId = url.searchParams.get('userId');
		const period = url.searchParams.get('period') || 'month';
		
		if (!userId) {
			return json({ 
				success: false, 
				error: 'userId is required' 
			}, { status: 400 });
		}
		
		// Calculate date range based on period
		const now = new Date();
		let startDate;
		
		switch (period) {
			case 'week':
				startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
				break;
			case 'month':
				startDate = new Date(now.getFullYear(), now.getMonth(), 1);
				break;
			case 'year':
				startDate = new Date(now.getFullYear(), 0, 1);
				break;
			default:
				startDate = new Date(now.getFullYear(), now.getMonth(), 1);
		}
		
		const startDateStr = startDate.toISOString().split('T')[0];
		const endDateStr = now.toISOString().split('T')[0];
		
		// Get detailed analytics data
		const entries = await sql`
			SELECT 
				date,
				day_level,
				recovery_level,
				productivity_level,
				EXTRACT(DOW FROM date) as day_of_week,
				EXTRACT(WEEK FROM date) as week_number
			FROM tracker_entries 
			WHERE user_id = ${userId} 
			AND date >= ${startDateStr} 
			AND date <= ${endDateStr}
			ORDER BY date ASC
		`;
		
		// Calculate comprehensive analytics
		const analytics = calculateDetailedAnalytics(entries, period);
		
		return json({ 
			success: true, 
			analytics: {
				...analytics,
				period,
				start_date: startDateStr,
				end_date: endDateStr,
				total_days: entries.length
			}
		});
		
	} catch (error) {
		console.error('Get analytics error:', error);
		return json({ 
			success: false, 
			error: 'Internal server error' 
		}, { status: 500 });
	}
}

function calculateDetailedAnalytics(entries, period) {
	const analytics = {
		// Basic stats
		total_entries: entries.length,
		high_days: 0,
		medium_days: 0,
		low_days: 0,
		
		// Averages
		avg_day_level: 0,
		avg_recovery_level: 0,
		avg_productivity_level: 0,
		
		// Day of week analysis
		day_of_week_stats: {},
		
		// Weekly trends (for month/year periods)
		weekly_trends: [],
		
		// Best and worst days
		best_days: [],
		worst_days: [],
		
		// Streaks
		current_streak: 0,
		longest_streak: 0,
		
		// Completion rate
		completion_rate: 0
	};
	
	if (entries.length === 0) {
		return analytics;
	}
	
	// Initialize day of week stats
	const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
	dayNames.forEach((day, index) => {
		analytics.day_of_week_stats[day] = {
			total_entries: 0,
			avg_day: 0,
			avg_recovery: 0,
			avg_productivity: 0,
			avg_overall: 0
		};
	});
	
	let dayTotal = 0, recoveryTotal = 0, productivityTotal = 0;
	let dayCount = 0, recoveryCount = 0, productivityCount = 0;
	
	// Process each entry
	entries.forEach(entry => {
		const dayOfWeek = dayNames[entry.day_of_week];
		const dayValue = getLevelValue(entry.day_level);
		const recoveryValue = getLevelValue(entry.recovery_level);
		const productivityValue = getLevelValue(entry.productivity_level);
		
		// Count levels
		if (entry.day_level === 'high') analytics.high_days++;
		else if (entry.day_level === 'medium') analytics.medium_days++;
		else if (entry.day_level === 'low') analytics.low_days++;
		
		// Calculate averages
		if (entry.day_level) {
			dayTotal += dayValue;
			dayCount++;
		}
		if (entry.recovery_level) {
			recoveryTotal += recoveryValue;
			recoveryCount++;
		}
		if (entry.productivity_level) {
			productivityTotal += productivityValue;
			productivityCount++;
		}
		
		// Day of week stats
		const dayStats = analytics.day_of_week_stats[dayOfWeek];
		dayStats.total_entries++;
		if (entry.day_level) dayStats.avg_day += dayValue;
		if (entry.recovery_level) dayStats.avg_recovery += recoveryValue;
		if (entry.productivity_level) dayStats.avg_productivity += productivityValue;
		
		// Track best/worst days
		const overallScore = (dayValue + recoveryValue + productivityValue) / 3;
		if (overallScore >= 2.5) {
			analytics.best_days.push({
				date: entry.date,
				score: overallScore,
				day_level: entry.day_level,
				recovery_level: entry.recovery_level,
				productivity_level: entry.productivity_level
			});
		} else if (overallScore <= 1.5) {
			analytics.worst_days.push({
				date: entry.date,
				score: overallScore,
				day_level: entry.day_level,
				recovery_level: entry.recovery_level,
				productivity_level: entry.productivity_level
			});
		}
	});
	
	// Finalize averages
	analytics.avg_day_level = dayCount > 0 ? dayTotal / dayCount : 0;
	analytics.avg_recovery_level = recoveryCount > 0 ? recoveryTotal / recoveryCount : 0;
	analytics.avg_productivity_level = productivityCount > 0 ? productivityTotal / productivityCount : 0;
	
	// Finalize day of week stats
	Object.keys(analytics.day_of_week_stats).forEach(day => {
		const stats = analytics.day_of_week_stats[day];
		if (stats.total_entries > 0) {
			stats.avg_day /= stats.total_entries;
			stats.avg_recovery /= stats.total_entries;
			stats.avg_productivity /= stats.total_entries;
			stats.avg_overall = (stats.avg_day + stats.avg_recovery + stats.avg_productivity) / 3;
		}
	});
	
	// Calculate streaks
	const streaks = calculateStreaks(entries);
	analytics.current_streak = streaks.current;
	analytics.longest_streak = streaks.longest;
	
	// Sort best/worst days
	analytics.best_days.sort((a, b) => b.score - a.score).slice(0, 5);
	analytics.worst_days.sort((a, b) => a.score - b.score).slice(0, 5);
	
	// Calculate completion rate (days with at least one entry vs total possible days)
	const totalPossibleDays = calculateTotalPossibleDays(period);
	analytics.completion_rate = (entries.length / totalPossibleDays) * 100;
	
	return analytics;
}

function getLevelValue(level) {
	switch (level) {
		case 'low': return 1;
		case 'medium': return 2;
		case 'high': return 3;
		default: return 0;
	}
}

function calculateStreaks(entries) {
	if (entries.length === 0) return { current: 0, longest: 0 };
	
	let currentStreak = 0;
	let longestStreak = 0;
	let tempStreak = 0;
	
	const today = new Date();
	let lastDate = null;
	
	for (const entry of entries) {
		const entryDate = new Date(entry.date);
		
		if (lastDate) {
			const dayDiff = Math.floor((entryDate - lastDate) / (1000 * 60 * 60 * 24));
			if (dayDiff === 1) {
				tempStreak++;
			} else {
				longestStreak = Math.max(longestStreak, tempStreak);
				tempStreak = 1;
			}
		} else {
			tempStreak = 1;
		}
		
		lastDate = entryDate;
	}
	
	longestStreak = Math.max(longestStreak, tempStreak);
	
	// Calculate current streak
	if (entries.length > 0) {
		const lastEntry = entries[entries.length - 1];
		const lastEntryDate = new Date(lastEntry.date);
		const daysSinceLastEntry = Math.floor((today - lastEntryDate) / (1000 * 60 * 60 * 24));
		
		if (daysSinceLastEntry <= 1) {
			currentStreak = tempStreak;
		}
	}
	
	return { current: currentStreak, longest: longestStreak };
}

function calculateTotalPossibleDays(period) {
	const now = new Date();
	
	switch (period) {
		case 'week':
			return 7;
		case 'month':
			return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
		case 'year':
			const isLeapYear = now.getFullYear() % 4 === 0;
			return isLeapYear ? 366 : 365;
		default:
			return 30;
	}
}