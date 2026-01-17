<script>
	import { onMount } from 'svelte';
	import { writable } from 'svelte/store';
	
	// Theme store
	export const theme = writable('light');
	
	let currentTheme = 'light';
	
	onMount(() => {
		// Load theme from localStorage
		const savedTheme = localStorage.getItem('theme') || 'light';
		currentTheme = savedTheme;
		theme.set(savedTheme);
		document.documentElement.setAttribute('data-theme', savedTheme);
	});
	
	function toggleTheme() {
		currentTheme = currentTheme === 'light' ? 'dark' : 'light';
		theme.set(currentTheme);
		localStorage.setItem('theme', currentTheme);
		document.documentElement.setAttribute('data-theme', currentTheme);
	}
</script>

<div class="app">
	<header class="header">
		<div class="container">
			<h1 class="logo">🎮 Life Tracker</h1>
			<button class="theme-toggle" on:click={toggleTheme}>
				{currentTheme === 'light' ? '🌙' : '☀️'}
			</button>
		</div>
	</header>
	
	<main class="main">
		<slot />
	</main>
	
	<footer class="footer">
		<div class="container">
			<a href="https://github.com/paulvp/life-tracker">Github</a>
		</div>
	</footer>
</div>

<style>
	:global(*) {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
	}
	
	:global(html) {
		font-family: 'Arial', sans-serif;
		font-size: 16px;
		line-height: 1.6;
	}
	
	:global([data-theme="light"]) {
		--bg-primary: #FFFEF9;
		--bg-secondary: #F8F7F2;
		--bg-card: #FFFFFF;
		--text-primary: #000000;
		--text-secondary: #333333;
		--accent: #FCD34D;
		--accent-hover: #F59E0B;
		--border: #000000;
		--shadow: #000000;
		--success: #4ADE80;
		--warning: #FB923C;
		--error: #EF4444;
	}
	
	:global([data-theme="dark"]) {
		--bg-primary: #1A1A1A;
		--bg-secondary: #2D2D2D;
		--bg-card: #333333;
		--text-primary: #FFFFFF;
		--text-secondary: #CCCCCC;
		--accent: #FCD34D;
		--accent-hover: #F59E0B;
		--border: #FFFFFF;
		--shadow: #FFFFFF;
		--success: #4ADE80;
		--warning: #FB923C;
		--error: #EF4444;
	}
	
	:global(body) {
		background-color: var(--bg-primary);
		color: var(--text-primary);
		transition: background-color 0.3s ease, color 0.3s ease;
	}
	
	.app {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
	
	.header {
		background-color: var(--bg-card);
		border-bottom: 3px solid var(--border);
		padding: 1rem 0;
		box-shadow: 0 4px 0 0 var(--shadow);
	}
	
	.container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 1rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	
	.logo {
		font-size: 1.5rem;
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.theme-toggle {
		background: var(--accent);
		border: 3px solid var(--border);
		border-radius: 12px;
		padding: 0.5rem 1rem;
		font-size: 1.2rem;
		cursor: pointer;
		transition: all 0.2s ease;
		box-shadow: 4px 4px 0 0 var(--shadow);
	}
	
	.theme-toggle:hover {
		transform: translate(2px, 2px);
		box-shadow: 2px 2px 0 0 var(--shadow);
	}
	
	.theme-toggle:active {
		transform: translate(4px, 4px);
		box-shadow: none;
	}
	
	.main {
		flex: 1;
		padding: 2rem 0;
	}
	
	.footer {
		background-color: var(--bg-secondary);
		border-top: 3px solid var(--border);
		padding: 1rem 0;
		text-align: center;
		color: var(--text-secondary);
	}
	
	/* Global component styles */
	:global(.btn) {
		background: var(--accent);
		border: 3px solid var(--border);
		border-radius: 12px;
		padding: 0.75rem 1.5rem;
		font-size: 1rem;
		font-weight: bold;
		color: var(--text-primary);
		cursor: pointer;
		transition: all 0.2s ease;
		box-shadow: 4px 4px 0 0 var(--shadow);
		text-decoration: none;
		display: inline-block;
	}
	
	:global(.btn:hover) {
		transform: translate(2px, 2px);
		box-shadow: 2px 2px 0 0 var(--shadow);
	}
	
	:global(.btn:active) {
		transform: translate(4px, 4px);
		box-shadow: none;
	}
	
	:global(.btn-success) {
		background: var(--success);
	}
	
	:global(.btn-warning) {
		background: var(--warning);
	}
	
	:global(.btn-error) {
		background: var(--error);
	}
	
	:global(.card) {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 16px;
		padding: 1.5rem;
		box-shadow: 6px 6px 0 0 var(--shadow);
		margin-bottom: 1.5rem;
	}
	
	:global(.input) {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 12px;
		padding: 0.75rem 1rem;
		font-size: 1rem;
		color: var(--text-primary);
		width: 100%;
		transition: all 0.2s ease;
	}
	
	:global(.input:focus) {
		outline: none;
		box-shadow: 0 0 0 3px var(--accent);
	}
	
	@media (max-width: 768px) {
		.container {
			padding: 0 0.5rem;
		}
		
		.logo {
			font-size: 1.2rem;
		}
		
		.main {
			padding: 1rem 0;
		}
	}
</style>