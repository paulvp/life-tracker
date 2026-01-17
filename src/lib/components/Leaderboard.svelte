<script>
	import { onMount } from 'svelte';
	import Toast from './Toast.svelte';
	
	export let userId;
	export let show = false;
	
	let loading = true;
	let error = null;
	let leaderboard = null;
	let selectedPeriod = 'today';
	
	// Toast notification
	let showToast = false;
	let toastMessage = '';
	let toastType = 'success';
	
	$: if (show && userId) {
		loadLeaderboard();
	}
	
	async function loadLeaderboard() {
		try {
			loading = true;
			error = null;
			
			const response = await fetch(`/api/leaderboard?period=${selectedPeriod}&userId=${userId}&limit=20`);
			const data = await response.json();
			
			if (data.success) {
				leaderboard = data.leaderboard;
			} else {
				throw new Error(data.error);
			}
			
		} catch (err) {
			console.error('Leaderboard error:', err);
			error = err.message;
		} finally {
			loading = false;
		}
	}
	
	function close() {
		show = false;
	}
	
	function changePeriod(period) {
		selectedPeriod = period;
		loadLeaderboard();
	}
	
	function showToastNotification(message, type = 'success') {
		toastMessage = message;
		toastType = type;
		showToast = true;
	}
	
	function getRankIcon(rank) {
		switch (rank) {
			case 1: return '🥇';
			case 2: return '🥈';
			case 3: return '🥉';
			default: return `#${rank}`;
		}
	}
	
	function getRatingStars(rating) {
		const fullStars = Math.floor(rating);
		const hasHalfStar = rating % 1 >= 0.5;
		let stars = '⭐'.repeat(fullStars);
		if (hasHalfStar) stars += '';
		return stars || '☆☆☆☆☆';
	}
	
	function getRatingColor(rating) {
		if (rating >= 4.5) return '#4ade80'; // green
		if (rating >= 3.5) return '#fbbf24'; // yellow
		if (rating >= 2.5) return '#fb923c'; // orange
		return '#ef4444'; // red
	}
	
	function isCurrentUser(user) {
		return user.id == userId;
	}
</script>

{#if show}
	<div class="modal-overlay" on:click={close} role="dialog" aria-modal="true">
		<div class="leaderboard-modal" on:click|stopPropagation>
			<div class="modal-header">
				<h2>🏆 Leaderboard</h2>
				<button class="close-btn" on:click={close} aria-label="Close leaderboard">×</button>
			</div>
			
			<div class="period-selector">
				<button 
					class="period-btn" 
					class:active={selectedPeriod === 'today'}
					on:click={() => changePeriod('today')}
				>
					Today
				</button>
				<button 
					class="period-btn" 
					class:active={selectedPeriod === 'week'}
					on:click={() => changePeriod('week')}
				>
					This Week
				</button>
				<button 
					class="period-btn" 
					class:active={selectedPeriod === 'month'}
					on:click={() => changePeriod('month')}
				>
					This Month
				</button>
			</div>
			
			{#if loading}
				<div class="loading">
					<div class="spinner"></div>
					<p>Loading leaderboard...</p>
				</div>
			{:else if error}
				<div class="error">
					<p>❌ {error}</p>
					<button class="btn" on:click={loadLeaderboard}>Retry</button>
				</div>
			{:else if leaderboard}
				<div class="leaderboard-content">
					<div class="leaderboard-header">
						<h3>{leaderboard.period_name} Rankings</h3>
						<p class="total-users">{leaderboard.total_users} active users</p>
					</div>
					
					{#if leaderboard.user_rank}
						<div class="user-rank-card" class:highlight={true}>
							<div class="rank-info">
								<span class="rank-badge your-rank">Your Rank: #{leaderboard.user_rank.rank}</span>
								<span class="rating-display">
									<span class="rating-stars">{getRatingStars(leaderboard.user_rank.rating)}</span>
									<span class="rating-value" style="color: {getRatingColor(leaderboard.user_rank.rating)}">
										{leaderboard.user_rank.rating}
									</span>
								</span>
							</div>
							<div class="user-info">
								<div class="user-avatar">
									{#if leaderboard.user_rank.profile_image}
										<img src={leaderboard.user_rank.profile_image} alt="Your avatar" />
									{:else}
										<div class="avatar-placeholder">
											{leaderboard.user_rank.username.charAt(0).toUpperCase()}
										</div>
									{/if}
								</div>
								<div class="user-details">
									<div class="user-name">
										{leaderboard.user_rank.display_name || leaderboard.user_rank.username}
									</div>
									<div class="user-stats">
										{leaderboard.user_rank.entry_count} entries
									</div>
								</div>
							</div>
						</div>
					{/if}
					
					<div class="leaderboard-list">
						{#each leaderboard.users.filter(user => !isCurrentUser(user)) as user, index}
							<div class="leaderboard-item" class:top-three={user.rank <= 3}>
								<div class="rank-position">
									<span class="rank-icon">{getRankIcon(user.rank)}</span>
								</div>
								
								<div class="user-avatar">
									{#if user.profile_image}
										<img src={user.profile_image} alt="{user.username} avatar" />
									{:else}
										<div class="avatar-placeholder">
											{user.username.charAt(0).toUpperCase()}
										</div>
									{/if}
								</div>
								
								<div class="user-info">
									<div class="user-name">
										{user.display_name || user.username}
									</div>
									<div class="user-stats">
										{user.entry_count} entries
									</div>
								</div>
								
								<div class="user-rating">
									<div class="rating-stars">{getRatingStars(user.rating)}</div>
									<div class="rating-value" style="color: {getRatingColor(user.rating)}">
										{user.rating}
									</div>
								</div>
							</div>
						{/each}
					</div>
					
					{#if leaderboard.users.length === 0}
						<div class="empty-state">
							<p>No entries found for {leaderboard.period_name.toLowerCase()}.</p>
							<p>Start tracking to appear on the leaderboard!</p>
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
	
	.leaderboard-modal {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 16px;
		padding: 2rem;
		max-width: 600px;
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
	
	.leaderboard-content {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	
	.leaderboard-header {
		text-align: center;
	}
	
	.leaderboard-header h3 {
		margin: 0 0 0.5rem 0;
		color: var(--text-primary);
	}
	
	.total-users {
		margin: 0;
		color: var(--text-secondary);
		font-size: 0.9rem;
	}
	
	.user-rank-card {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 12px;
		padding: 1rem;
		color: var(--text-primary);
		display: flex;
		justify-content: space-between;
		align-items: center;
		box-shadow: 4px 4px 0 0 var(--shadow);
	}
	
	.rank-info {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-right: 12px;
	}
	
	.your-rank {
		background: var(--accent);
		color: white;
		padding: 0.25rem 0.5rem;
		border-radius: 6px;
		font-size: 0.9rem;
		font-weight: bold;
	}
	
	.rating-display {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	
	.rating-stars {
		font-size: 1rem;
	}
	
	.rating-value {
		font-weight: bold;
		font-size: 1.2rem;
	}
	
	.leaderboard-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	
	.leaderboard-item {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 12px;
		padding: 1rem;
		display: flex;
		align-items: center;
		gap: 1rem;
		transition: all 0.2s ease;
	}
	
	.leaderboard-item.current-user {
		background: var(--accent);
		color: white;
		box-shadow: 2px 2px 0 0 var(--shadow);
	}
	
	.leaderboard-item.top-three {
		background: var(--success);
		color: white;
		box-shadow: 3px 3px 0 0 var(--shadow);
	}
	
	.rank-position {
		min-width: 50px;
		text-align: center;
	}
	
	.rank-icon {
		font-size: 1.5rem;
		font-weight: bold;
	}
	
	.user-avatar {
		width: 50px;
		height: 50px;
		border-radius: 50%;
		overflow: hidden;
		border: 2px solid var(--border);
	}
	
	.user-avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	
	.avatar-placeholder {
		width: 100%;
		height: 100%;
		background: var(--accent);
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: bold;
		font-size: 1.2rem;
		color: white;
	}
	
	.user-info {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	
	.user-details {
		flex: 1;
	}
	
	.user-name {
		font-weight: bold;
		margin-bottom: 0.25rem;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	
	.you-badge {
		background: rgba(255, 255, 255, 0.3);
		padding: 0.125rem 0.5rem;
		border-radius: 4px;
		font-size: 0.8rem;
		font-weight: bold;
	}
	
	.user-stats {
		font-size: 0.9rem;
		opacity: 0.8;
	}
	
	.user-rating {
		text-align: center;
		min-width: 80px;
	}
	
	.user-rating .rating-stars {
		font-size: 0.9rem;
		margin-bottom: 0.25rem;
	}
	
	.user-rating .rating-value {
		font-weight: bold;
		font-size: 1rem;
	}
	
	.empty-state {
		text-align: center;
		padding: 3rem 1rem;
		color: var(--text-secondary);
	}
	
	.empty-state p {
		margin: 0.5rem 0;
	}
	
	@media (max-width: 768px) {
		.leaderboard-modal {
			padding: 1rem;
			margin: 0.5rem;
		}
		
		.user-rank-card {
			flex-direction: column;
			gap: 1rem;
			text-align: center;
		}
		
		.leaderboard-item {
			flex-wrap: wrap;
			gap: 0.5rem;
		}
		
		.user-info {
			flex-direction: column;
			align-items: flex-start;
		}
		
		.period-selector {
			flex-direction: column;
		}
	}
</style>