import { json } from '@sveltejs/kit';
import { sql } from '$lib/db.js';
import { OPENROUTER_API_KEY, AI_MODEL } from '$lib/env.js';

export async function POST({ request }) {
	try {
		const { userId } = await request.json();
		
		if (!userId) {
			return json({ 
				success: false, 
				error: 'userId is required' 
			}, { status: 400 });
		}

		if (!OPENROUTER_API_KEY) {
			return json({ 
				success: false, 
				error: 'AI insights not configured' 
			}, { status: 503 });
		}
		
		// Get user's recent data (last 30 days)
		const thirtyDaysAgo = new Date();
		thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
		const startDate = thirtyDaysAgo.toISOString().split('T')[0];
		const endDate = new Date().toISOString().split('T')[0];
		
		const entries = await sql`
			SELECT date, day_level, recovery_level, productivity_level, notes
			FROM tracker_entries 
			WHERE user_id = ${userId} 
			AND date >= ${startDate} 
			AND date <= ${endDate}
			ORDER BY date DESC
		`;
		
		const stats = await sql`
			SELECT * FROM user_stats WHERE user_id = ${userId}
		`;
		
		if (entries.length === 0) {
			return json({
				success: true,
				insights: {
					summary: "Start tracking your daily progress to get personalized AI insights!",
					recommendations: [
						"Make your first entry to begin your journey",
						"Track consistently for better insights",
						"Use all three trackers for comprehensive analysis"
					],
					patterns: [],
					goals: ["Build a 7-day streak", "Reach level 2", "Unlock your first achievement"]
				}
			});
		}
		
		// Prepare data for AI analysis
		const dataForAI = {
			totalEntries: entries.length,
			currentStreak: stats[0]?.current_streak || 0,
			level: stats[0]?.level || 1,
			totalPoints: stats[0]?.total_points || 0,
			recentEntries: entries.slice(0, 14), // Last 14 days
			averages: calculateAverages(entries)
		};
		
		// Generate AI insights
		const insights = await generateAIInsights(dataForAI);
		
		return json({ 
			success: true, 
			insights 
		});
		
	} catch (error) {
		console.error('AI insights error:', error);
		return json({ 
			success: false, 
			error: 'Failed to generate insights' 
		}, { status: 500 });
	}
}

async function generateAIInsights(data) {
	try {
		const prompt = `
You are a life coach AI analyzing someone's daily tracking data. Provide personalized insights in JSON format.

Data Summary:
- Total entries: ${data.totalEntries}
- Current streak: ${data.currentStreak} days
- Level: ${data.level}
- Total points: ${data.totalPoints}
- Day level average: ${data.averages.day.toFixed(1)}/3
- Recovery level average: ${data.averages.recovery.toFixed(1)}/3  
- Productivity level average: ${data.averages.productivity.toFixed(1)}/3

Recent entries (last 14 days):
${data.recentEntries.map(e => `${e.date}: Day=${e.day_level||'none'}, Recovery=${e.recovery_level||'none'}, Productivity=${e.productivity_level||'none'}`).join('\n')}

Provide insights in this exact JSON format:
{
  "summary": "A encouraging 2-3 sentence summary of their progress",
  "recommendations": ["3-4 specific actionable recommendations"],
  "patterns": ["2-3 patterns you notice in their data"],
  "goals": ["3 achievable short-term goals based on their current progress"]
}

Be encouraging, specific, and focus on actionable advice. Keep it positive and motivating.
`;

		const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
			method: 'POST',
			headers: {
				'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
				'Content-Type': 'application/json',
				'X-Title': 'Life Tracker AI Insights'
			},
			body: JSON.stringify({
				model: AI_MODEL,
				messages: [
					{
						role: 'user',
						content: prompt
					}
				],
				max_tokens: 1000,
				temperature: 0.7
			})
		});

		if (!response.ok) {
			throw new Error(`OpenRouter API error: ${response.status}`);
		}

		const result = await response.json();
		const aiResponse = result.choices[0]?.message?.content;
		
		if (!aiResponse) {
			throw new Error('No response from AI');
		}

		// Parse JSON response
		try {
			return JSON.parse(aiResponse);
		} catch (parseError) {
			// Fallback if JSON parsing fails
			return {
				summary: "Your tracking journey is progressing well! Keep up the consistent effort.",
				recommendations: [
					"Continue your daily tracking habit",
					"Focus on improving your lowest-scoring tracker",
					"Aim for a longer streak to unlock more achievements"
				],
				patterns: [
					"You're building good tracking consistency",
					"Some areas show room for improvement"
				],
				goals: [
					"Maintain your current streak",
					"Improve your average scores",
					"Unlock the next achievement"
				]
			};
		}
		
	} catch (error) {
		console.error('OpenRouter API error:', error);
		
		// Fallback insights based on data
		return generateFallbackInsights(data);
	}
}

function calculateAverages(entries) {
	const totals = { day: 0, recovery: 0, productivity: 0, count: 0 };
	
	entries.forEach(entry => {
		if (entry.day_level) {
			totals.day += getLevelValue(entry.day_level);
			totals.count++;
		}
		if (entry.recovery_level) {
			totals.recovery += getLevelValue(entry.recovery_level);
		}
		if (entry.productivity_level) {
			totals.productivity += getLevelValue(entry.productivity_level);
		}
	});
	
	const count = Math.max(totals.count, 1);
	return {
		day: totals.day / count,
		recovery: totals.recovery / count,
		productivity: totals.productivity / count
	};
}

function getLevelValue(level) {
	switch (level) {
		case 'low': return 1;
		case 'medium': return 2;
		case 'high': return 3;
		default: return 0;
	}
}

function generateFallbackInsights(data) {
	const insights = {
		summary: `You've made ${data.totalEntries} entries and reached level ${data.level}. `,
		recommendations: [],
		patterns: [],
		goals: []
	};
	
	// Generate summary
	if (data.currentStreak > 7) {
		insights.summary += "Your consistency is impressive! Keep building on this strong foundation.";
	} else if (data.currentStreak > 0) {
		insights.summary += "You're building good momentum. Focus on extending your streak.";
	} else {
		insights.summary += "Ready to start fresh? Consistency is key to unlocking your potential.";
	}
	
	// Generate recommendations
	if (data.averages.day < 2) {
		insights.recommendations.push("Focus on improving your daily experience - small changes can make a big difference");
	}
	if (data.averages.recovery < 2) {
		insights.recommendations.push("Prioritize better sleep and recovery - it's the foundation of everything else");
	}
	if (data.averages.productivity < 2) {
		insights.recommendations.push("Try time-blocking or the Pomodoro technique to boost productivity");
	}
	if (data.currentStreak < 7) {
		insights.recommendations.push("Aim for a 7-day streak to unlock the Week Warrior achievement");
	}
	
	// Generate patterns
	if (data.currentStreak > 0) {
		insights.patterns.push(`You're on a ${data.currentStreak}-day tracking streak`);
	}
	if (data.averages.day > data.averages.recovery && data.averages.day > data.averages.productivity) {
		insights.patterns.push("Your day quality tends to be higher than recovery and productivity");
	}
	
	// Generate goals
	insights.goals.push(`Reach level ${data.level + 1} (need ${(data.level + 1) * 100 - data.totalPoints} more XP)`);
	if (data.currentStreak < 30) {
		insights.goals.push("Build a 30-day streak for the Month Master achievement");
	}
	insights.goals.push("Achieve 90% average in one category for a full week");
	
	return insights;
}