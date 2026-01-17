<script>
	import { createEventDispatcher } from 'svelte';
	
	export let achievement;
	export let show = false;
	
	const dispatch = createEventDispatcher();
	
	function close() {
		show = false;
		dispatch('close');
	}
	
	// Auto-close after 5 seconds
	if (show) {
		setTimeout(() => {
			close();
		}, 5000);
	}
</script>

{#if show && achievement}
	<div 
		class="notification-overlay" 
		on:click={close}
		on:keydown={(e) => e.key === 'Escape' && close()}
		role="dialog"
		aria-modal="true"
		tabindex="-1"
	>
		<div 
			class="achievement-notification"
			role="alertdialog"
			aria-labelledby="achievement-title"
			aria-describedby="achievement-description"
		>
			<div class="notification-header">
				<h3 id="achievement-title">🎉 Achievement Unlocked!</h3>
				<button class="close-btn" on:click={close} aria-label="Close notification">×</button>
			</div>
			
			<div class="achievement-content">
				<div class="achievement-icon">
					{achievement.name.split(' ')[0]}
				</div>
				<div class="achievement-details">
					<h4>{achievement.name}</h4>
					<p id="achievement-description">{achievement.description}</p>
					{#if achievement.points > 0}
						<div class="points">+{achievement.points} XP</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.notification-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		animation: fadeIn 0.3s ease;
	}
	
	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}
	
	.achievement-notification {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 16px;
		padding: 2rem;
		box-shadow: 8px 8px 0 0 var(--shadow);
		max-width: 400px;
		width: 90%;
		animation: slideIn 0.3s ease;
	}
	
	@keyframes slideIn {
		from { 
			transform: translateY(-50px);
			opacity: 0;
		}
		to { 
			transform: translateY(0);
			opacity: 1;
		}
	}
	
	.notification-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
	}
	
	.notification-header h3 {
		margin: 0;
		color: var(--text-primary);
		font-size: 1.2rem;
	}
	
	.close-btn {
		background: none;
		border: none;
		font-size: 1.5rem;
		cursor: pointer;
		color: var(--text-secondary);
		padding: 0;
		width: 30px;
		height: 30px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		transition: all 0.2s ease;
	}
	
	.close-btn:hover {
		background: var(--bg-secondary);
		color: var(--text-primary);
	}
	
	.achievement-content {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	
	.achievement-icon {
		font-size: 3rem;
		flex-shrink: 0;
	}
	
	.achievement-details h4 {
		margin: 0 0 0.5rem 0;
		color: var(--text-primary);
		font-size: 1.1rem;
	}
	
	.achievement-details p {
		margin: 0 0 0.5rem 0;
		color: var(--text-secondary);
		font-size: 0.9rem;
	}
	
	.points {
		background: var(--accent);
		color: var(--text-primary);
		padding: 0.25rem 0.5rem;
		border-radius: 8px;
		font-size: 0.8rem;
		font-weight: bold;
		display: inline-block;
	}
	
	@media (max-width: 768px) {
		.achievement-notification {
			padding: 1.5rem;
		}
		
		.achievement-content {
			flex-direction: column;
			text-align: center;
		}
		
		.achievement-icon {
			font-size: 2.5rem;
		}
	}
</style>