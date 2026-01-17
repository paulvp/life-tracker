<script>
	import { onMount } from 'svelte';
	import { writable } from 'svelte/store';
	import HeatmapGrid from '$lib/components/HeatmapGrid.svelte';
	import AchievementNotification from '$lib/components/AchievementNotification.svelte';
	import AnalyticsView from '$lib/components/AnalyticsView.svelte';
	import ExportModal from '$lib/components/ExportModal.svelte';
	import AchievementsView from '$lib/components/AchievementsView.svelte';
	import UserProfile from '$lib/components/UserProfile.svelte';
	import Leaderboard from '$lib/components/Leaderboard.svelte';
	import AuthModal from '$lib/components/AuthModal.svelte';
	
	let currentUser = null;
	let userStats = null;
	let loading = true;
	let showAuthModal = false;
	
	// Achievement notification
	let showAchievement = false;
	let currentAchievement = null;
	
	// Modal states
	let showAnalytics = false;
	let showExport = false;
	let showAchievements = false;
	let showProfile = false;
	let showLeaderboard = false;
	
	// Theme store
	let currentTheme = 'light';
	
	onMount(async () => {
		// Initialize database via API
		try {
			await fetch('/api/init', { method: 'POST' });
			// Run migration for new profile features
			await fetch('/api/migrate', { method: 'POST' });
		} catch (err) {
			console.error('Database initialization failed:', err);
		}
		
		// Load user from localStorage
		const savedUser = localStorage.getItem('currentUser');
		if (savedUser) {
			currentUser = JSON.parse(savedUser);
			await loadUserStats();
		}
		
		// Load theme
		const savedTheme = localStorage.getItem('theme') || 'light';
		currentTheme = savedTheme;
		
		loading = false;
	});
	
	async function handleLogin(event) {
		const user = event.detail;
		currentUser = user;
		localStorage.setItem('currentUser', JSON.stringify(currentUser));
		await loadUserStats();
	}
	
	async function loadUserStats() {
		if (!currentUser) return;
		
		try {
			const response = await fetch(`/api/stats?userId=${currentUser.id}`);
			const data = await response.json();
			
			if (data.success) {
				userStats = data.stats;
			}
		} catch (err) {
			console.error('Load stats error:', err);
		}
	}
	
	function handleLogout() {
		currentUser = null;
		userStats = null;
		localStorage.removeItem('currentUser');
	}
	
	function showLoginForm() {
		showAuthModal = true;
	}
	
	// Calculate level progress
	$: levelProgress = userStats ? (userStats.total_points % 100) : 0;
	$: nextLevelPoints = userStats ? (100 - levelProgress) : 100;
	
	// Handle achievement notifications
	function showAchievementNotification(achievement) {
		currentAchievement = achievement;
		showAchievement = true;
	}
	
	function handleAchievementClose() {
		showAchievement = false;
		currentAchievement = null;
	}
	
	// Quick action handlers
	function viewAnalytics() {
		if (!currentUser) {
			alert('Please log in to view analytics');
			return;
		}
		showAnalytics = true;
	}
	
	function viewAchievements() {
		if (!currentUser) {
			alert('Please log in to view achievements');
			return;
		}
		showAchievements = true;
	}
	
	function exportData() {
		if (!currentUser) {
			alert('Please log in to export data');
			return;
		}
		showExport = true;
	}
	
	function openSettings() {
		if (!currentUser) {
			alert('Please log in to access settings');
			return;
		}
		showProfile = true;
	}
	
	function viewLeaderboard() {
		if (!currentUser) {
			alert('Please log in to view leaderboard');
			return;
		}
		showLeaderboard = true;
	}
</script>

<svelte:head>
	<title>Life Tracker - Track Your Daily Progress</title>
	<meta name="description" content="Track your daily progress with our Neo-Brutalism style life tracker" />
</svelte:head>

<div class="container">
	{#if loading}
		<div class="loading-screen">
			<div class="spinner"></div>
			<h2>Loading Life Tracker...</h2>
		</div>
	{:else if !currentUser}
		<div class="welcome-section">
			<div class="hero">
				<h1>🎮 Life Tracker</h1>
				<p class="hero-subtitle">
					Track your daily progress with style. Monitor your day quality, recovery, and productivity 
					with our beautiful Neo-Brutalism interface.
				</p>
				
				<div class="features">
					<div class="feature">
						<div class="feature-icon">📊</div>
						<h3>Interactive Heatmap</h3>
						<p>Visualize your progress throughout the year</p>
					</div>
					<div class="feature">
						<div class="feature-icon">🏆</div>
						<h3>Achievements</h3>
						<p>Unlock rewards as you build consistent habits</p>
					</div>
					<div class="feature">
						<div class="feature-icon">📈</div>
						<h3>Statistics</h3>
						<p>Track streaks, levels, and detailed analytics</p>
					</div>
				</div>
				
				<button class="btn btn-large" on:click={showLoginForm}>
					Get Started
				</button>
			</div>
		</div>
	{:else}
		<!-- Main Dashboard -->
		<div class="dashboard">
			<div class="dashboard-header">
				<div class="user-info">
					<h1>Welcome back, {currentUser.username}! 👋</h1>
					<button class="btn-logout" on:click={handleLogout}>
						Logout
					</button>
				</div>
				
				{#if userStats}
					<div class="stats-overview">
						<div class="stat-card">
							<div class="stat-icon">🎯</div>
							<div class="stat-content">
								<div class="stat-value">Level {userStats.level}</div>
								<div class="stat-label">
									{levelProgress}/100 XP
									<div class="progress-bar">
										<div class="progress-fill" style="width: {levelProgress}%"></div>
									</div>
								</div>
							</div>
						</div>
						
						<div class="stat-card">
							<div class="stat-icon">🔥</div>
							<div class="stat-content">
								<div class="stat-value">{userStats.current_streak}</div>
								<div class="stat-label">Current Streak</div>
							</div>
						</div>
						
						<div class="stat-card">
							<div class="stat-icon">📊</div>
							<div class="stat-content">
								<div class="stat-value">{userStats.total_entries}</div>
								<div class="stat-label">Total Entries</div>
							</div>
						</div>
						
						<div class="stat-card">
							<div class="stat-icon">⭐</div>
							<div class="stat-content">
								<div class="stat-value">{userStats.total_points}</div>
								<div class="stat-label">Total Points</div>
							</div>
						</div>
						
						<div class="stat-card leaderboard-preview" on:click={viewLeaderboard}>
							<div class="stat-icon">🏆</div>
							<div class="stat-content">
								<div class="stat-value">Rankings</div>
								<div class="stat-label">View Leaderboard</div>
							</div>
						</div>
					</div>
				{/if}
			</div>
			
			<!-- Heatmap Component -->
			<HeatmapGrid 
				userId={currentUser.id} 
				theme={currentTheme}
				on:achievement={e => showAchievementNotification(e.detail)}
			/>
			
			<!-- Quick Actions -->
			<div class="quick-actions card">
				<h3>Quick Actions</h3>
				<div class="actions-grid">
					<button class="action-btn" on:click={viewAnalytics}>
						<span class="action-icon">📈</span>
						<span>View Analytics</span>
					</button>
					<button class="action-btn" on:click={viewAchievements}>
						<span class="action-icon">🏆</span>
						<span>Achievements</span>
					</button>
					<button class="action-btn" on:click={exportData}>
						<span class="action-icon">📤</span>
						<span>Export Data</span>
					</button>
					<button class="action-btn" on:click={openSettings}>
						<span class="action-icon">👤</span>
						<span>Profile</span>
					</button>
					<button class="action-btn" on:click={viewLeaderboard}>
						<span class="action-icon">🏆</span>
						<span>Leaderboard</span>
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>

<!-- Auth Modal -->
<AuthModal 
	bind:show={showAuthModal}
	on:login={handleLogin}
/>

<!-- Achievement Notification -->
<AchievementNotification 
	achievement={currentAchievement}
	bind:show={showAchievement}
	on:close={handleAchievementClose}
/>

<!-- Analytics Modal -->
<AnalyticsView 
	userId={currentUser?.id}
	bind:show={showAnalytics}
/>

<!-- Export Modal -->
<ExportModal 
	userId={currentUser?.id}
	bind:show={showExport}
/>

<!-- Achievements Modal -->
<AchievementsView 
	userId={currentUser?.id}
	bind:show={showAchievements}
/>

<!-- User Profile Modal -->
<UserProfile 
	userId={currentUser?.id}
	bind:currentUser={currentUser}
	bind:show={showProfile}
/>

<!-- Leaderboard Modal -->
<Leaderboard 
	userId={currentUser?.id}
	bind:show={showLeaderboard}
/>

<style>
	.container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 1rem;
	}
	
	.loading-screen {
		text-align: center;
		padding: 4rem 2rem;
	}
	
	.spinner {
		width: 60px;
		height: 60px;
		border: 6px solid var(--bg-secondary);
		border-top: 6px solid var(--accent);
		border-radius: 50%;
		animation: spin 1s linear infinite;
		margin: 0 auto 2rem;
	}
	
	@keyframes spin {
		0% { transform: rotate(0deg); }
		100% { transform: rotate(360deg); }
	}
	
	.welcome-section {
		max-width: 800px;
		margin: 0 auto;
	}
	
	.hero {
		text-align: center;
		padding: 3rem 0;
	}
	
	.hero h1 {
		font-size: 3rem;
		margin-bottom: 1rem;
		color: var(--text-primary);
	}
	
	.hero-subtitle {
		font-size: 1.2rem;
		color: var(--text-secondary);
		margin-bottom: 3rem;
		line-height: 1.6;
	}
	
	.features {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
		gap: 2rem;
		margin-bottom: 3rem;
	}
	
	.feature {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 16px;
		padding: 2rem;
		text-align: center;
		box-shadow: 6px 6px 0 0 var(--shadow);
	}
	
	.feature-icon {
		font-size: 3rem;
		margin-bottom: 1rem;
	}
	
	.feature h3 {
		margin-bottom: 0.5rem;
		color: var(--text-primary);
	}
	
	.feature p {
		color: var(--text-secondary);
		font-size: 0.9rem;
	}
	
	.btn-large {
		font-size: 1.2rem;
		padding: 1rem 2rem;
	}
	
	.dashboard-header {
		margin-bottom: 2rem;
	}
	
	.user-info {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 2rem;
		flex-wrap: wrap;
		gap: 1rem;
	}
	
	.user-info h1 {
		margin: 0;
		font-size: 2rem;
	}
	
	.btn-logout {
		background: var(--error);
		border: 2px solid var(--border);
		border-radius: 8px;
		padding: 0.5rem 1rem;
		color: white;
		cursor: pointer;
		font-weight: bold;
		transition: all 0.2s ease;
	}
	
	.btn-logout:hover {
		transform: translate(1px, 1px);
	}
	
	.stats-overview {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 1rem;
	}
	
	.stat-card {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 12px;
		padding: 1rem;
		display: flex;
		align-items: center;
		gap: 1rem;
		box-shadow: 4px 4px 0 0 var(--shadow);
	}
	
	.stat-card.leaderboard-preview {
		cursor: pointer;
		transition: all 0.2s ease;
		background: var(--accent);
		color: white;
	}
	
	.stat-card.leaderboard-preview:hover {
		transform: translate(2px, 2px);
		box-shadow: 2px 2px 0 0 var(--shadow);
	}
	
	.stat-icon {
		font-size: 2rem;
	}
	
	.stat-content {
		flex: 1;
	}
	
	.stat-value {
		font-size: 1.5rem;
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.stat-label {
		font-size: 0.8rem;
		color: var(--text-secondary);
	}
	
	.progress-bar {
		background: var(--bg-secondary);
		border-radius: 4px;
		height: 6px;
		margin-top: 0.25rem;
		overflow: hidden;
	}
	
	.progress-fill {
		background: var(--accent);
		height: 100%;
		transition: width 0.3s ease;
	}
	
	.quick-actions {
		margin-top: 2rem;
	}
	
	.quick-actions h3 {
		margin-bottom: 1rem;
	}
	
	.actions-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 1rem;
	}
	
	.action-btn {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 12px;
		padding: 1rem;
		cursor: pointer;
		transition: all 0.2s ease;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		text-decoration: none;
		color: var(--text-primary);
	}
	
	.action-btn:hover {
		background: var(--accent);
		transform: translate(2px, 2px);
	}
	
	.action-icon {
		font-size: 1.5rem;
	}
	
	@media (max-width: 768px) {
		.hero h1 {
			font-size: 2rem;
		}
		
		.hero-subtitle {
			font-size: 1rem;
		}
		
		.features {
			grid-template-columns: 1fr;
		}
		
		.user-info {
			flex-direction: column;
			align-items: stretch;
			text-align: center;
		}
		
		.stats-overview {
			grid-template-columns: repeat(2, 1fr);
		}
		
		.stat-card {
			flex-direction: column;
			text-align: center;
		}
		
		.actions-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>