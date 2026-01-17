<script>
	import { createEventDispatcher } from 'svelte';
	
	export let message = '';
	export let type = 'success'; // success, error, info
	export let show = false;
	export let duration = 3000;
	
	const dispatch = createEventDispatcher();
	
	let timeoutId;
	
	$: if (show && duration > 0) {
		clearTimeout(timeoutId);
		timeoutId = setTimeout(() => {
			show = false;
			dispatch('close');
		}, duration);
	}
	
	function close() {
		show = false;
		dispatch('close');
	}
</script>

{#if show}
	<div class="toast toast-{type}" role="alert">
		<div class="toast-content">
			<span class="toast-icon">
				{#if type === 'success'}✅
				{:else if type === 'error'}❌
				{:else if type === 'info'}ℹ️
				{:else}📢
				{/if}
			</span>
			<span class="toast-message">{message}</span>
		</div>
		<button class="toast-close" on:click={close} aria-label="Close notification">×</button>
	</div>
{/if}

<style>
	.toast {
		position: fixed;
		top: 20px;
		right: 20px;
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 12px;
		padding: 1rem;
		box-shadow: 4px 4px 0 0 var(--shadow);
		z-index: 1000;
		display: flex;
		align-items: center;
		gap: 1rem;
		min-width: 300px;
		animation: slideIn 0.3s ease;
	}
	
	@keyframes slideIn {
		from {
			transform: translateX(100%);
			opacity: 0;
		}
		to {
			transform: translateX(0);
			opacity: 1;
		}
	}
	
	.toast-success {
		background: #4ADE80;
		color: #000;
	}
	
	.toast-error {
		background: #EF4444;
		color: #fff;
	}
	
	.toast-info {
		background: var(--accent);
		color: #000;
	}
	
	.toast-content {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex: 1;
	}
	
	.toast-icon {
		font-size: 1.2rem;
	}
	
	.toast-message {
		font-weight: bold;
		font-size: 0.9rem;
	}
	
	.toast-close {
		background: none;
		border: none;
		font-size: 1.5rem;
		cursor: pointer;
		color: inherit;
		padding: 0;
		width: 24px;
		height: 24px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		transition: all 0.2s ease;
	}
	
	.toast-close:hover {
		background: rgba(0, 0, 0, 0.1);
	}
	
	@media (max-width: 768px) {
		.toast {
			top: 10px;
			right: 10px;
			left: 10px;
			min-width: auto;
		}
	}
</style>