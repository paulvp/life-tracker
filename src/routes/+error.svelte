<script>
	import { page } from '$app/stores';
</script>

<div class="error-container">
	<div class="error-card">
		<div class="error-icon">😵</div>
		<h1>Oops! Something went wrong</h1>
		<p class="error-message">
			{$page.error?.message || 'An unexpected error occurred'}
		</p>
		<div class="error-actions">
			<a href="/" class="btn">Go Home</a>
			<button class="btn" on:click={() => window.location.reload()}>
				Refresh Page
			</button>
		</div>
	</div>
</div>

<style>
	.error-container {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
		background: var(--bg-primary);
	}
	
	.error-card {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 16px;
		padding: 3rem;
		text-align: center;
		box-shadow: 6px 6px 0 0 var(--shadow);
		max-width: 500px;
		width: 100%;
	}
	
	.error-icon {
		font-size: 4rem;
		margin-bottom: 1rem;
	}
	
	.error-card h1 {
		margin-bottom: 1rem;
		color: var(--text-primary);
	}
	
	.error-message {
		color: var(--text-secondary);
		margin-bottom: 2rem;
		font-size: 1.1rem;
	}
	
	.error-actions {
		display: flex;
		gap: 1rem;
		justify-content: center;
		flex-wrap: wrap;
	}
</style>