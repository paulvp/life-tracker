<script>
	import { onMount } from 'svelte';
	import Toast from './Toast.svelte';
	
	export let userId;
	export let show = false;
	
	let loading = true;
	let error = null;
	let achievements = [];
	let allAchievements = [
		{
			id: 'first-step',
			title: 'First Steps',
			description: 'Log your first day',
			icon: '🎯',
			category: 'Getting Started'
		},
		{
			id: 'week-warrior',
			title: 'Week Warrior',
			description: 'Maintain a 7-day streak',
			icon: '⚡',
			category: 'Streaks'
		},
		{
			id: 'month-master',
			title: 'Monthly Master',
			description: 'Maintain a 30-day streak',
			icon: '🏆',
			category: 'Streaks'
		},
		{
			id: 'year-legend',
			title: 'Year Legend',
			description: 'Maintain a 365-day streak',
			icon: '🌟',
			category: 'Streaks'
		},
		{
			id: 'perfectionist',
			title: 'Perfectionist',
			description: '7 consecutive days with 100% (all "high")',
			icon: '🏅',
			category: 'Performance'
		},
		{
			id: 'excellence',
			title: 'Excellence',
			description: '90% average for a month',
			icon: '💎',
			category: 'Performance'
		},
		{
			id: 'level-5',
			title: 'Rising Star',
			description: 'Reach level 5',
			icon: '🚀',
			category: 'Levels'
		},
		{
			id: 'level-10',
			title: 'Dedicated Tracker',
			description: 'Reach level 10',
			icon: '👑',
			category: 'Levels'
		},
		{
			id: 'century',
			title: 'Century Club',
			description: 'Log 100 entries',
			icon: '💯',
			category: 'Milestones'
		},
		{
			id: '5k-club',
			title: '5K Club',
			description: 'Earn 5000 XP',
			icon: '⭐',
			category: 'Milestones'
		}
	];
	
	// Toast notification
	let showToast = false;
	let toastMessage = '';
	let toastType = 'success';
	
	$: if (show && userId) {
		loadAchievements();
	}
	
	async function loadAchievements() {
		try {
			loading = true;
			error = null;
			
			const response = await fetch(`/api/achievements?userId=${userId}`);
			const data = await response.json();
			
			if (data.success) {
				achievements = data.achievements;
			} else {
				throw new Error(data.error);
			}
			
		} catch (err) {
			console.error('Achievements error:', err);
			error = err.message;
		} finally {
			loading = false;
		}
	}
	
	function close() {
		show = false;
	}
	
	function isUnlocked(achievementId) {
		return achievements.some(a => a.achievement_id === achievementId);
	}
	
	function getUnlockedDate(achievementId) {
		const achievement = achievements.find(a => a.achievement_id === achievementId);
		return achievement ? new Date(achievement.unlocked_at).toLocaleDateString() : null;
	}
	
	function getAchievementsByCategory() {
		const categories = {};
		allAchievements.forEach(achievement => {
			if (!categories[achievement.category]) {
				categories[achievement.category] = [];
			}
			categories[achievement.category].push(achievement);
		});
		return categories;
	}
	
	function showToastNotification(message, type = 'success') {
		toastMessage = message;
		toastType = type;
		showToast = true;
	}
</script>

{#if show}
	<div class="modal-overlay" on:click={close} role="dialog" aria-modal="true">
		<div class="achievements-modal" on:click|stopPropagation>
			<div class="modal-header">
				<h2>🏆 Achievements</h2>
				<button class="close-btn" on:click={close} aria-label="Close achievements">×</button>
			</div>
			
			{#if loading}
				<div class="loading">
					<div class="spinner"></div>
					<p>Loading achievements...</p>
				</div>
			{:else if error}
				<div class="error">
					<p>❌ {error}</p>
					<button class="btn" on:click={loadAchievements}>Retry</button>
				</div>
			{:else}
				<div class="achievements-content">
					<div class="achievements-summary">
						<div class="summary-stat">
							<span class="stat-value">{achievements.length}</span>
							<span class="stat-label">Unlocked</span>
						</div>
						<div class="summary-stat">
							<span class="stat-value">{allAchievements.length - achievements.length}</span>
							<span class="stat-label">Remaining</span>
						</div>
						<div class="summary-stat">
							<span class="stat-value">{Math.round((achievements.length / allAchievements.length) * 100)}%</span>
							<span class="stat-label">Complete</span>
						</div>
					</div>
					
					{#each Object.entries(getAchievementsByCategory()) as [category, categoryAchievements]}
						<div class="achievement-category">
							<h3>{category}</h3>
							<div class="achievements-grid">
								{#each categoryAchievements as achievement}
									<div class="achievement-card" class:unlocked={isUnlocked(achievement.id)}>
										<div class="achievement-icon">
											{achievement.icon}
										</div>
										<div class="achievement-info">
											<h4>{achievement.title}</h4>
											<p>{achievement.description}</p>
											{#if isUnlocked(achievement.id)}
												<div class="unlock-date">
													Unlocked: {getUnlockedDate(achievement.id)}
												</div>
											{:else}
												<div class="locked-status">🔒 Locked</div>
											{/if}
										</div>
									</div>
								{/each}
							</div>
						</div>
					{/each}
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
	
	.achievements-modal {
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
	
	.achievements-content {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}
	
	.achievements-summary {
		display: flex;
		justify-content: center;
		gap: 2rem;
		padding: 1rem;
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 12px;
	}
	
	.summary-stat {
		text-align: center;
	}
	
	.stat-value {
		display: block;
		font-size: 2rem;
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.stat-label {
		font-size: 0.9rem;
		color: var(--text-secondary);
	}
	
	.achievement-category h3 {
		margin-bottom: 1rem;
		color: var(--text-primary);
		font-size: 1.2rem;
	}
	
	.achievements-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 1rem;
		margin-bottom: 2rem;
	}
	
	.achievement-card {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 12px;
		padding: 1rem;
		display: flex;
		align-items: center;
		gap: 1rem;
		transition: all 0.2s ease;
		opacity: 0.5;
	}
	
	.achievement-card.unlocked {
		opacity: 1;
		background: var(--success);
		color: white;
		box-shadow: 4px 4px 0 0 var(--shadow);
		transform: scale(1.02);
	}
	
	.achievement-card.unlocked .achievement-info h4,
	.achievement-card.unlocked .achievement-info p {
		color: white;
	}
	
	.achievement-icon {
		font-size: 2rem;
		min-width: 60px;
		text-align: center;
	}
	
	.achievement-info {
		flex: 1;
	}
	
	.achievement-info h4 {
		margin: 0 0 0.25rem 0;
		font-size: 1rem;
		color: var(--text-primary);
	}
	
	.achievement-info p {
		margin: 0 0 0.5rem 0;
		font-size: 0.9rem;
		color: var(--text-secondary);
	}
	
	.unlock-date {
		font-size: 0.8rem;
		color: rgba(255, 255, 255, 0.8);
		font-weight: bold;
	}
	
	.locked-status {
		font-size: 0.8rem;
		color: var(--text-secondary);
		font-weight: bold;
	}
	
	@media (max-width: 768px) {
		.achievements-modal {
			padding: 1rem;
			margin: 0.5rem;
		}
		
		.achievements-grid {
			grid-template-columns: 1fr;
		}
		
		.achievements-summary {
			flex-direction: column;
			gap: 1rem;
		}
		
		.achievement-card {
			flex-direction: column;
			text-align: center;
		}
	}
</style>