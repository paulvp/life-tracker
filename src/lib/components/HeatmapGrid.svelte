<script>
	import { onMount, createEventDispatcher } from 'svelte';
	import { writable } from 'svelte/store';
	import HeatmapCell from './HeatmapCell.svelte';
	import Toast from './Toast.svelte';
	import { 
		generateYearGrid, 
		getMonthLabels, 
		getDayLabels, 
		getNextLevel,
		debounce 
	} from '$lib/utils/heatmapHelpers.js';
	
	export let userId;
	export let tracker = 'day';
	export let year = new Date().getFullYear();
	export let theme = 'light';
	
	const dispatch = createEventDispatcher();
	
	let loading = true;
	let error = null;
	let entries = {};
	let grid = [];
	
	// Toast notification
	let showToast = false;
	let toastMessage = '';
	let toastType = 'success';
	
	const monthLabels = getMonthLabels();
	const dayLabels = getDayLabels();
	
	// Debounced save function
	const debouncedSave = debounce(saveEntry, 500);
	
	onMount(async () => {
		await loadData();
	});
	
	async function loadData() {
		try {
			loading = true;
			error = null;
			
			const startDate = `${year}-01-01`;
			const endDate = `${year}-12-31`;
			
			const response = await fetch(`/api/entries?userId=${userId}&startDate=${startDate}&endDate=${endDate}`);
			const data = await response.json();
			
			if (data.success) {
				// Convert entries array to object for quick lookup
				entries = {};
				data.entries.forEach(entry => {
					entries[entry.date] = entry;
				});
				
				// Generate grid
				grid = generateYearGrid(year);
			} else {
				error = data.error || 'Failed to load data';
			}
		} catch (err) {
			console.error('Load data error:', err);
			error = 'Failed to load data';
		} finally {
			loading = false;
		}
	}
	
	function getEntryLevel(date) {
		const entry = entries[date];
		if (!entry) return 'empty';
		
		switch (tracker) {
			case 'day':
				return entry.day_level || 'empty';
			case 'recovery':
				return entry.recovery_level || 'empty';
			case 'productivity':
				return entry.productivity_level || 'empty';
			default:
				return 'empty';
		}
	}
	
	function handleCellClick(event) {
		const { date, currentLevel } = event.detail;
		const nextLevel = getNextLevel(currentLevel);
		
		// Update local state immediately for responsive UI
		const entry = entries[date] || { 
			user_id: userId, 
			date,
			day_level: null,
			recovery_level: null,
			productivity_level: null
		};
		
		// Update the specific tracker level
		const levelKey = `${tracker}_level`;
		entry[levelKey] = nextLevel === 'empty' ? null : nextLevel;
		entries[date] = entry;
		
		// Trigger reactivity
		entries = { ...entries };
		
		// Save to database (debounced)
		debouncedSave(entry);
	}
	
	function markAllToday(level) {
		const today = new Date().toISOString().split('T')[0];
		
		// Update local state immediately
		const entry = entries[today] || { 
			user_id: userId, 
			date: today,
			day_level: null,
			recovery_level: null,
			productivity_level: null
		};
		
		// Update the specific tracker level
		const levelKey = `${tracker}_level`;
		entry[levelKey] = level;
		entries[today] = entry;
		
		// Trigger reactivity
		entries = { ...entries };
		
		// Save to database (debounced)
		debouncedSave(entry);
		
		// Show toast notification
		const trackerName = tracker.charAt(0).toUpperCase() + tracker.slice(1);
		const levelName = level.charAt(0).toUpperCase() + level.slice(1);
		showToastNotification(`${trackerName} level set to ${levelName} for today!`, 'success');
	}
	
	function showToastNotification(message, type = 'success') {
		toastMessage = message;
		toastType = type;
		showToast = true;
	}
	
	function calculateMonthlyProgress() {
		const now = new Date();
		const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
		const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
		
		let totalDays = 0;
		let filledDays = 0;
		let totalScore = 0;
		let maxScore = 0;
		
		// Iterate through days of current month
		for (let d = new Date(startOfMonth); d <= endOfMonth; d.setDate(d.getDate() + 1)) {
			const dateStr = d.toISOString().split('T')[0];
			const entry = entries[dateStr];
			
			totalDays++;
			maxScore += 3; // Max score per day is 3 (high level)
			
			if (entry) {
				const level = getEntryLevel(dateStr);
				if (level !== 'empty') {
					filledDays++;
					switch (level) {
						case 'low': totalScore += 1; break;
						case 'medium': totalScore += 2; break;
						case 'high': totalScore += 3; break;
					}
				}
			}
		}
		
		return maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
	}
	
	async function saveEntry(entry) {
		try {
			const response = await fetch('/api/entries', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					userId: entry.user_id,
					date: entry.date,
					dayLevel: entry.day_level,
					recoveryLevel: entry.recovery_level,
					productivityLevel: entry.productivity_level,
					notes: entry.notes
				})
			});
			
			const data = await response.json();
			
			if (data.success) {
				// Check for new achievements
				if (data.newAchievements && data.newAchievements.length > 0) {
					// Show first achievement (could be enhanced to show all)
					dispatch('achievement', data.newAchievements[0]);
				}
			} else {
				console.error('Save error:', data.error);
				// Could show a toast notification here
			}
		} catch (err) {
			console.error('Save entry error:', err);
		}
	}
	
	// Get month positions for labels
	function getMonthPositions() {
		const positions = [];
		let currentMonth = -1;
		
		grid.forEach((week, weekIndex) => {
			const firstDayOfWeek = week[0];
			if (firstDayOfWeek.isCurrentYear && firstDayOfWeek.month !== currentMonth) {
				currentMonth = firstDayOfWeek.month;
				positions.push({
					month: currentMonth,
					weekIndex,
					label: monthLabels[currentMonth]
				});
			}
		});
		
		return positions;
	}
	
	$: monthPositions = getMonthPositions();
	
	// Calculate monthly progress
	$: monthlyProgress = calculateMonthlyProgress();
</script>

<div class="heatmap-container">
	<div class="heatmap-header">
		<h3>
			{tracker.charAt(0).toUpperCase() + tracker.slice(1)} Tracker - {year}
		</h3>
		
		<div class="tracker-selector">
			<button 
				class="btn-small" 
				class:active={tracker === 'day'}
				on:click={() => tracker = 'day'}
			>
				Day
			</button>
			<button 
				class="btn-small" 
				class:active={tracker === 'recovery'}
				on:click={() => tracker = 'recovery'}
			>
				Recovery
			</button>
			<button 
				class="btn-small" 
				class:active={tracker === 'productivity'}
				on:click={() => tracker = 'productivity'}
			>
				Productivity
			</button>
		</div>
	</div>
	
	{#if loading}
		<div class="loading">
			<div class="spinner"></div>
			<p>Loading heatmap data...</p>
		</div>
	{:else if error}
		<div class="error">
			<p>❌ {error}</p>
			<button class="btn" on:click={loadData}>Retry</button>
		</div>
	{:else}
		<div class="heatmap-wrapper">
			<!-- Month labels -->
			<div class="month-labels">
				{#each monthPositions as { month, weekIndex, label }}
					<div 
						class="month-label" 
						style="left: {weekIndex * 14 + 20}px"
					>
						{label}
					</div>
				{/each}
			</div>
			
			<div class="heatmap-grid-container">
				<!-- Day labels -->
				<div class="day-labels">
					{#each dayLabels as label, index}
						<div class="day-label" style="top: {index * 14 + 2}px">
							{label}
						</div>
					{/each}
				</div>
				
				<!-- Heatmap grid -->
				<div class="heatmap-grid">
					{#each grid as week, weekIndex}
						<div class="week-column">
							{#each week as day, dayIndex}
								<HeatmapCell
									date={day.date}
									level={getEntryLevel(day.date)}
									{tracker}
									isCurrentYear={day.isCurrentYear}
									{theme}
									on:click={handleCellClick}
								/>
							{/each}
						</div>
					{/each}
				</div>
			</div>
			
			<!-- Legend -->
			<div class="legend">
				<span class="legend-label">Less</span>
				<div class="legend-colors">
					<div class="legend-color" style="background-color: #F3F4F6"></div>
					<div class="legend-color" style="background-color: #FCD34D"></div>
					<div class="legend-color" style="background-color: #FB923C"></div>
					<div class="legend-color" style="background-color: #4ADE80"></div>
				</div>
				<span class="legend-label">More</span>
			</div>
			
			<!-- Control Buttons -->
			<div class="controls">
				{#if tracker === 'day'}
					<button class="control-btn" on:click={() => markAllToday('low')}>
						⚡ Mark Today: Low
					</button>
					<button class="control-btn" on:click={() => markAllToday('medium')}>
						🔥 Mark Today: Medium
					</button>
					<button class="control-btn control-btn-primary" on:click={() => markAllToday('high')}>
						💪 Mark Today: High
					</button>
				{:else if tracker === 'recovery'}
					<button class="control-btn" on:click={() => markAllToday('low')}>
						😴 Mark Today: Poor
					</button>
					<button class="control-btn" on:click={() => markAllToday('medium')}>
						😊 Mark Today: Good
					</button>
					<button class="control-btn control-btn-primary" on:click={() => markAllToday('high')}>
						✨ Mark Today: Great
					</button>
				{:else if tracker === 'productivity'}
					<button class="control-btn" on:click={() => markAllToday('low')}>
						📱 Mark Today: Low
					</button>
					<button class="control-btn" on:click={() => markAllToday('medium')}>
						💼 Mark Today: Medium
					</button>
					<button class="control-btn control-btn-primary" on:click={() => markAllToday('high')}>
						🚀 Mark Today: High
					</button>
				{/if}
			</div>
			
			<!-- Progress Bar -->
			<div class="progress-section">
				<div class="progress-label">
					<span>Monthly Progress</span>
					<span>{Math.round(monthlyProgress)}%</span>
				</div>
				<div class="progress-bar">
					<div class="progress-fill" style="width: {monthlyProgress}%"></div>
				</div>
			</div>
		</div>
	{/if}
</div>

<!-- Toast Notification -->
<Toast 
	bind:show={showToast}
	message={toastMessage}
	type={toastType}
	on:close={() => showToast = false}
/>

<style>
	.heatmap-container {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 16px;
		padding: 1.5rem;
		box-shadow: 6px 6px 0 0 var(--shadow);
		margin-bottom: 2rem;
	}
	
	.heatmap-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
		gap: 1rem;
	}
	
	.heatmap-header h3 {
		margin: 0;
		font-size: 1.2rem;
	}
	
	.tracker-selector {
		display: flex;
		gap: 0.5rem;
	}
	
	.btn-small {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 8px;
		padding: 0.4rem 0.8rem;
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.2s ease;
	}
	
	.btn-small:hover {
		background: var(--accent);
	}
	
	.btn-small.active {
		background: var(--accent);
		box-shadow: 2px 2px 0 0 var(--shadow);
	}
	
	.loading, .error {
		text-align: center;
		padding: 2rem;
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
	
	.heatmap-wrapper {
		position: relative;
	}
	
	.month-labels {
		position: relative;
		height: 20px;
		margin-bottom: 0.5rem;
	}
	
	.month-label {
		position: absolute;
		font-size: 0.8rem;
		color: var(--text-secondary);
		font-weight: bold;
	}
	
	.heatmap-grid-container {
		position: relative;
		display: flex;
	}
	
	.day-labels {
		position: relative;
		width: 40px;
		margin-right: 0.5rem;
	}
	
	.day-label {
		position: absolute;
		font-size: 0.7rem;
		color: var(--text-secondary);
		width: 35px;
		text-align: right;
	}
	
	.heatmap-grid {
		display: flex;
		gap: 2px;
		overflow-x: auto;
		padding-bottom: 0.5rem;
	}
	
	.week-column {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	
	.legend {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		margin-top: 1rem;
		font-size: 0.8rem;
		color: var(--text-secondary);
	}
	
	.legend-colors {
		display: flex;
		gap: 2px;
	}
	
	.legend-color {
		width: 12px;
		height: 12px;
		border: 1px solid var(--border);
		border-radius: 2px;
	}
	
	.controls {
		display: flex;
		gap: 0.75rem;
		margin-top: 1.5rem;
		flex-wrap: wrap;
		justify-content: center;
	}
	
	.control-btn {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 12px;
		padding: 0.75rem 1.5rem;
		font-size: 0.9rem;
		font-weight: bold;
		cursor: pointer;
		transition: all 0.2s ease;
		box-shadow: 3px 3px 0 0 var(--shadow);
		color: var(--text-primary);
	}
	
	.control-btn:hover {
		transform: translate(2px, 2px);
		box-shadow: 1px 1px 0 0 var(--shadow);
	}
	
	.control-btn:active {
		transform: translate(3px, 3px);
		box-shadow: none;
	}
	
	.control-btn-primary {
		background: var(--accent);
		color: var(--text-primary);
	}
	
	.control-btn-primary:hover {
		background: var(--accent-hover);
	}
	
	.progress-section {
		margin-top: 1.5rem;
		padding-top: 1rem;
		border-top: 2px solid var(--border);
	}
	
	.progress-label {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.5rem;
		font-size: 0.9rem;
		font-weight: bold;
		color: var(--text-secondary);
	}
	
	.progress-bar {
		height: 12px;
		background: var(--bg-secondary);
		border-radius: 8px;
		overflow: hidden;
		border: 2px solid var(--border);
	}
	
	.progress-fill {
		height: 100%;
		background: var(--success);
		transition: width 0.5s ease;
		border-radius: 4px;
	}
	
	@media (max-width: 768px) {
		.heatmap-container {
			padding: 1rem;
		}
		
		.heatmap-header {
			flex-direction: column;
			align-items: stretch;
		}
		
		.tracker-selector {
			justify-content: center;
		}
		
		.day-labels {
			width: 30px;
		}
		
		.day-label {
			font-size: 0.6rem;
			width: 25px;
		}
		
		.month-label {
			font-size: 0.7rem;
		}
	}
</style>