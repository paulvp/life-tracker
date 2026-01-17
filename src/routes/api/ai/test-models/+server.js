import { json } from '@sveltejs/kit';
import { OPENROUTER_API_KEY } from '$lib/env.js';

// Test endpoint to compare different AI models
// Usage: POST /api/ai/test-models with { "models": ["model1", "model2"], "prompt": "test prompt" }

export async function POST({ request }) {
	try {
		const { models, prompt } = await request.json();
		
		if (!OPENROUTER_API_KEY) {
			return json({ 
				success: false, 
				error: 'OpenRouter API key not configured' 
			}, { status: 503 });
		}
		
		if (!models || !Array.isArray(models) || models.length === 0) {
			return json({ 
				success: false, 
				error: 'Models array is required' 
			}, { status: 400 });
		}
		
		if (!prompt) {
			return json({ 
				success: false, 
				error: 'Prompt is required' 
			}, { status: 400 });
		}
		
		const testPrompt = prompt || `
You are a life coach AI. Analyze this sample data and provide insights in JSON format:

Sample Data:
- Total entries: 15
- Current streak: 5 days
- Level: 3
- Day level average: 2.1/3
- Recovery level average: 1.8/3
- Productivity level average: 2.3/3

Provide insights in this JSON format:
{
  "summary": "Brief encouraging summary",
  "recommendations": ["2-3 specific recommendations"],
  "patterns": ["1-2 patterns noticed"],
  "goals": ["2-3 achievable goals"]
}
`;
		
		const results = [];
		
		// Test each model
		for (const model of models) {
			const startTime = Date.now();
			
			try {
				const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
					method: 'POST',
					headers: {
						'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
						'Content-Type': 'application/json',
						'X-Title': 'Life Tracker Model Test'
					},
					body: JSON.stringify({
						model: model,
						messages: [
							{
								role: 'user',
								content: testPrompt
							}
						],
						max_tokens: 800,
						temperature: 0.7
					})
				});
				
				const endTime = Date.now();
				const responseTime = endTime - startTime;
				
				if (!response.ok) {
					results.push({
						model,
						success: false,
						error: `HTTP ${response.status}`,
						responseTime
					});
					continue;
				}
				
				const data = await response.json();
				const content = data.choices[0]?.message?.content;
				
				// Try to parse as JSON
				let parsedContent;
				try {
					parsedContent = JSON.parse(content);
				} catch {
					parsedContent = { raw: content };
				}
				
				results.push({
					model,
					success: true,
					content: parsedContent,
					responseTime,
					usage: data.usage,
					cost: calculateCost(model, data.usage)
				});
				
			} catch (error) {
				results.push({
					model,
					success: false,
					error: error.message,
					responseTime: Date.now() - startTime
				});
			}
		}
		
		return json({ 
			success: true, 
			results,
			summary: {
				totalModels: models.length,
				successful: results.filter(r => r.success).length,
				failed: results.filter(r => !r.success).length,
				avgResponseTime: results.reduce((sum, r) => sum + r.responseTime, 0) / results.length
			}
		});
		
	} catch (error) {
		console.error('Model test error:', error);
		return json({ 
			success: false, 
			error: 'Model test failed' 
		}, { status: 500 });
	}
}

function calculateCost(model, usage) {
	if (!usage) return null;
	
	// Approximate costs per 1M tokens (as of 2024)
	const costs = {
		'anthropic/claude-3-haiku': { input: 0.25, output: 1.25 },
		'anthropic/claude-3-sonnet': { input: 3.0, output: 15.0 },
		'openai/gpt-4o-mini': { input: 0.15, output: 0.60 },
		'openai/gpt-3.5-turbo': { input: 0.50, output: 1.50 },
		'meta-llama/llama-3.1-8b-instruct': { input: 0.05, output: 0.05 }
	};
	
	const modelCosts = costs[model];
	if (!modelCosts) return null;
	
	const inputCost = (usage.prompt_tokens / 1000000) * modelCosts.input;
	const outputCost = (usage.completion_tokens / 1000000) * modelCosts.output;
	
	return {
		inputCost: inputCost.toFixed(6),
		outputCost: outputCost.toFixed(6),
		totalCost: (inputCost + outputCost).toFixed(6),
		currency: 'USD'
	};
}