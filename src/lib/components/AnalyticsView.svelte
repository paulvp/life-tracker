<script>
	import { onMount } from 'svelte';
	import Toast from './Toast.svelte';
	
	export let userId;
	export let show = false;
	
	let loading = true;
	let error = null;
	let analytics = null;
	let aiInsights = null;
	let selectedPeriod = 'month';
	let loadingAI = false;
	
	// Toast notification
	let showToast = false;
	let toastMessage = '';
	let toastType = 'success';
	
	$: if (show && userId) {
		loadAnalytics();
	}
	
	async function loadAnalytics() {
		try {
			loading = true;
			error = null;
			
			// Load analytics data only
			const analyticsResponse = await fetch(`/api/analytics?userId=${userId}&period=${selectedPeriod}`);
			const analyticsData = await analyticsResponse.json();
			
			if (analyticsData.success) {
				analytics = analyticsData.analytics;
			} else {
				throw new Error(analyticsData.error);
			}
			
		} catch (err) {
			console.error('Analytics error:', err);
			error = err.message;
		} finally {
			loading = false;
		}
	}
	
	async function loadAIInsights() {
		try {
			loadingAI = true;
			
			const insightsResponse = await fetch('/api/ai/insights', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ userId })
			});
			const insightsData = await insightsResponse.json();
			
			if (insightsData.success) {
				aiInsights = insightsData.insights;
				showToastNotification('AI analysis completed!');
			} else {
				throw new Error(insightsData.error);
			}
			
		} catch (err) {
			console.error('AI insights error:', err);
			showToastNotification('Failed to generate AI insights', 'error');
		} finally {
			loadingAI = false;
		}
	}
	
	function close() {
		show = false;
		aiInsights = null; // Reset AI insights when closing
	}
	
	function changePeriod(period) {
		selectedPeriod = period;
		aiInsights = null; // Reset AI insights when changing period
		loadAnalytics();
	}
	
	function showToastNotification(message, type = 'success') {
		toastMessage = message;
		toastType = type;
		showToast = true;
	}
	
	function formatPercentage(value) {
		return Math.round(value * 100 / 3);
	}
	
	function getDayName(dayIndex) {
		const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
		return days[dayIndex] || 'Unknown';
	}
</script>

{#if show}
	<div class="modal-overlay" on:click={close} role="dialog" aria-modal="true">
		<div class="analytics-modal" on:click|stopPropagation>
			<div class="modal-header">
				<h2>📈 Analytics & Insights</h2>
				<button class="close-btn" on:click={close} aria-label="Close analytics">×</button>
			</div>
			
			<div class="period-selector">
				<button 
					class="period-btn" 
					class:active={selectedPeriod === 'week'}
					on:click={() => changePeriod('week')}
				>
					Week
				</button>
				<button 
					class="period-btn" 
					class:active={selectedPeriod === 'month'}
					on:click={() => changePeriod('month')}
				>
					Month
				</button>
				<button 
					class="period-btn" 
					class:active={selectedPeriod === 'year'}
					on:click={() => changePeriod('year')}
				>
					Year
				</button>
			</div>
			
			{#if loading}
				<div class="loading">
					<div class="spinner"></div>
					<p>Analyzing your data...</p>
				</div>
			{:else if error}
				<div class="error">
					<p>❌ {error}</p>
					<button class="btn" on:click={loadAnalytics}>Retry</button>
				</div>
			{:else if analytics}
				<div class="analytics-content">
					<!-- AI Analysis Section -->
					<div class="ai-analysis-section">
						<div class="ai-header">
							<h3>🤖 AI Analysis</h3>
							<button 
								class="btn btn-ai" 
								on:click={loadAIInsights}
								disabled={loadingAI}
							>
								{loadingAI ? 'Analyzing...' : 'Analyze with AI'}
							</button>
						</div>
						
						{#if aiInsights}
							<div class="insight-card">
								<div class="insight-summary">
									<h4>Summary</h4>
									<p>{aiInsights.summary}</p>
								</div>
								
								{#if aiInsights.recommendations?.length > 0}
									<div class="insight-recommendations">
										<h4>💡 Recommendations</h4>
										<ul>
											{#each aiInsights.recommendations as rec}
												<li>{rec}</li>
											{/each}
										</ul>
									</div>
								{/if}
								
								{#if aiInsights.patterns?.length > 0}
									<div class="insight-patterns">
										<h4>📊 Patterns</h4>
										<ul>
											{#each aiInsights.patterns as pattern}
												<li>{pattern}</li>
											{/each}
										</ul>
									</div>
								{/if}
								
								{#if aiInsights.goals?.length > 0}
									<div class="insight-goals">
										<h4>🎯 Suggested Goals</h4>
										<ul>
											{#each aiInsights.goals as goal}
												<li>{goal}</li>
											{/each}
										</ul>
									</div>
								{/if}
							</div>
						{:else}
							<div class="ai-placeholder">
								<p>Click "Analyze with AI" to get personalized insights about your data patterns and recommendations for improvement.</p>
							</div>
						{/if}
					</div>
					
					<!-- Statistics Overview -->
					<div class="stats-overview">
						<h3>📊 Statistics Overview</h3>
						<div class="stats-grid">
							<div class="stat-item">
								<div class="stat-value">{analytics.total_entries}</div>
								<div class="stat-label">Total Entries</div>
							</div>
							<div class="stat-item">
								<div class="stat-value">{analytics.current_streak}</div>
								<div class="stat-label">Current Streak</div>
							</div>
							<div class="stat-item">
								<div class="stat-value">{Math.round(analytics.completion_rate)}%</div>
								<div class="stat-label">Completion Rate</div>
							</div>
							<div class="stat-item">
								<div class="stat-value">{analytics.longest_streak}</div>
								<div class="stat-label">Longest Streak</div>
							</div>
						</div>
					</div>
					
					<!-- Averages -->
					<div class="averages-section">
						<h3>📈 Average Performance</h3>
						<div class="averages-grid">
							<div class="average-item">
								<div class="average-label">Day Quality</div>
								<div class="progress-bar">
									<div class="progress-fill" style="width: {formatPercentage(analytics.avg_day_level)}%"></div>
								</div>
								<div class="average-value">{formatPercentage(analytics.avg_day_level)}%</div>
							</div>
							<div class="average-item">
								<div class="average-label">Recovery</div>
								<div class="progress-bar">
									<div class="progress-fill" style="width: {formatPercentage(analytics.avg_recovery_level)}%"></div>
								</div>
								<div class="average-value">{formatPercentage(analytics.avg_recovery_level)}%</div>
							</div>
							<div class="average-item">
								<div class="average-label">Productivity</div>
								<div class="progress-bar">
									<div class="progress-fill" style="width: {formatPercentage(analytics.avg_productivity_level)}%"></div>
								</div>
								<div class="average-value">{formatPercentage(analytics.avg_productivity_level)}%</div>
							</div>
						</div>
					</div>
					
					<!-- Day of Week Analysis -->
					{#if analytics.day_of_week_stats}
						<div class="day-analysis">
							<h3>📅 Day of Week Analysis</h3>
							<div class="day-stats">
								{#each Object.entries(analytics.day_of_week_stats) as [day, stats]}
									{#if stats.total_entries > 0}
										<div class="day-stat">
											<div class="day-name">{day}</div>
											<div class="day-score">{Math.round(stats.avg_overall * 100 / 3)}%</div>
											<div class="day-entries">{stats.total_entries} entries</div>
										</div>
									{/if}
								{/each}
							</div>
						</div>
					{/if}
					
					<!-- Best and Worst Days -->
					{#if analytics.best_days?.length > 0}
						<div class="best-worst-days">
							<div class="best-days">
								<h4>🌟 Best Days</h4>
								{#each analytics.best_days.slice(0, 3) as day}
									<div class="day-item">
										<span class="day-date">{day.date}</span>
										<span class="day-score">{Math.round(day.score * 100 / 3)}%</span>
									</div>
								{/each}
							</div>
							
							{#if analytics.worst_days?.length > 0}
								<div class="worst-days">
									<h4>📉 Areas for Improvement</h4>
									{#each analytics.worst_days.slice(0, 3) as day}
										<div class="day-item">
											<span class="day-date">{day.date}</span>
											<span class="day-score">{Math.round(day.score * 100 / 3)}%</span>
										</div>
									{/each}
								</div>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</div>
{/if}

<!-- Toast Notification -->
<Toast 
	bind:show={showToast}
	message={toastMessage}
	type={toastType}
	on:close={() => showToast = false}
/>

<style>
	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.8);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		padding: 1rem;
	}
	
	.analytics-modal {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 16px;
		padding: 2rem;
		max-width: 900px;
		width: 100%;
		max-height: 90vh;
		overflow-y: auto;
		box-shadow: 8px 8px 0 0 var(--shadow);
		position: relative;
	}
	
	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1.5rem;
	}
	
	.modal-header h2 {
		margin: 0;
		font-size: 1.5rem;
		color: var(--text-primary);
	}
	
	.close-btn {
		background: var(--error);
		border: 2px solid var(--border);
		border-radius: 50%;
		width: 40px;
		height: 40px;
		color: white;
		font-size: 1.5rem;
		font-weight: bold;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.2s ease;
	}
	
	.close-btn:hover {
		transform: translate(1px, 1px);
	}
	
	.period-selector {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 2rem;
		justify-content: center;
	}
	
	.period-btn {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 8px;
		padding: 0.5rem 1rem;
		cursor: pointer;
		font-weight: bold;
		transition: all 0.2s ease;
	}
	
	.period-btn:hover {
		background: var(--accent);
	}
	
	.period-btn.active {
		background: var(--accent);
		box-shadow: 2px 2px 0 0 var(--shadow);
	}
	
	.loading, .error {
		text-align: center;
		padding: 3rem;
	}
	
	.spinner {
		width: 40px;
		height: 40px;
		border: 4px solid var(--bg-secondary);
		border-top: 4px solid var(--accent);
		border-radius: 50%;
		animation: spin 1s linear infinite;
		margin: 0 auto 1rem;
	}
	
	@keyframes spin {
		0% { transform: rotate(0deg); }
		100% { transform: rotate(360deg); }
	}
	
	.analytics-content {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}
	
	.ai-analysis-section {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 12px;
		padding: 1.5rem;
	}
	
	.ai-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
	}
	
	.ai-header h3 {
		margin: 0;
		color: var(--text-primary);
	}
	
	.btn-ai {
		background: var(--accent);
		border: 2px solid var(--border);
		border-radius: 8px;
		padding: 0.5rem 1rem;
		color: white;
		font-weight: bold;
		cursor: pointer;
		transition: all 0.2s ease;
		box-shadow: 2px 2px 0 0 var(--shadow);
	}
	
	.btn-ai:hover:not(:disabled) {
		transform: translate(1px, 1px);
	}
	
	.btn-ai:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	
	.ai-placeholder {
		text-align: center;
		padding: 2rem;
		color: var(--text-secondary);
		font-style: italic;
	}
	
	.stats-overview h3,
	.averages-section h3,
	.day-analysis h3 {
		margin-bottom: 1rem;
		color: var(--text-primary);
	}
	
	.insight-card {
		background: var(--bg-card);
		border: 2px solid var(--border);
		border-radius: 12px;
		padding: 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	
	.insight-card h4 {
		margin: 0 0 0.5rem 0;
		color: var(--text-primary);
	}
	
	.insight-card ul {
		margin: 0;
		padding-left: 1.5rem;
	}
	
	.insight-card li {
		margin-bottom: 0.5rem;
		color: var(--text-secondary);
	}
	
	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 1rem;
	}
	
	.stat-item {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 12px;
		padding: 1rem;
		text-align: center;
	}
	
	.stat-value {
		font-size: 2rem;
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.stat-label {
		font-size: 0.9rem;
		color: var(--text-secondary);
		margin-top: 0.5rem;
	}
	
	.averages-grid {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	
	.average-item {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	
	.average-label {
		min-width: 120px;
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.progress-bar {
		flex: 1;
		height: 20px;
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 10px;
		overflow: hidden;
	}
	
	.progress-fill {
		height: 100%;
		background: var(--success);
		transition: width 0.5s ease;
	}
	
	.average-value {
		min-width: 50px;
		text-align: right;
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.day-stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
		gap: 1rem;
	}
	
	.day-stat {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 8px;
		padding: 1rem;
		text-align: center;
	}
	
	.day-name {
		font-weight: bold;
		color: var(--text-primary);
		margin-bottom: 0.5rem;
	}
	
	.day-score {
		font-size: 1.2rem;
		font-weight: bold;
		color: var(--success);
	}
	
	.day-entries {
		font-size: 0.8rem;
		color: var(--text-secondary);
		margin-top: 0.25rem;
	}
	
	.best-worst-days {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 2rem;
	}
	
	.best-days h4,
	.worst-days h4 {
		margin-bottom: 1rem;
		color: var(--text-primary);
	}
	
	.day-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.5rem;
		background: var(--bg-secondary);
		border-radius: 8px;
		margin-bottom: 0.5rem;
	}
	
	.day-date {
		color: var(--text-primary);
	}
	
	.day-score {
		font-weight: bold;
		color: var(--success);
	}
	
	@media (max-width: 768px) {
		.analytics-modal {
			padding: 1rem;
			margin: 0.5rem;
		}
		
		.ai-header {
			flex-direction: column;
			gap: 1rem;
			align-items: stretch;
		}
		
		.best-worst-days {
			grid-template-columns: 1fr;
		}
		
		.stats-grid {
			grid-template-columns: repeat(2, 1fr);
		}
		
		.average-item {
			flex-direction: column;
			align-items: stretch;
		}
		
		.average-label {
			min-width: auto;
			text-align: center;
		}
	}
</style>