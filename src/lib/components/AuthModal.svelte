<script>
	import { createEventDispatcher } from 'svelte';
	
	export let show = false;
	
	const dispatch = createEventDispatcher();
	
	let activeTab = 'login'; // 'login' or 'signup'
	let loading = false;
	let error = null;
	
	// Login form
	let loginUsername = '';
	let loginPassword = '';
	
	// Signup form
	let signupUsername = '';
	let signupEmail = '';
	let signupPassword = '';
	let signupConfirmPassword = '';
	
	function switchTab(tab) {
		activeTab = tab;
		error = null;
	}
	
	function closeModal() {
		if (!loading) {
			show = false;
			resetForms();
		}
	}
	
	function resetForms() {
		loginUsername = '';
		loginPassword = '';
		signupUsername = '';
		signupEmail = '';
		signupPassword = '';
		signupConfirmPassword = '';
		error = null;
	}
	
	async function handleLogin() {
		if (!loginUsername.trim()) {
			error = 'Please enter your username';
			return;
		}
		
		try {
			loading = true;
			error = null;
			
			const response = await fetch('/api/auth/login', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ 
					username: loginUsername.trim()
				})
			});
			
			const data = await response.json();
			
			if (data.success) {
				dispatch('login', data.user);
				closeModal();
			} else {
				error = data.error;
			}
		} catch (err) {
			console.error('Login error:', err);
			error = 'Login failed. Please try again.';
		} finally {
			loading = false;
		}
	}
	
	async function handleSignup() {
		// Validation
		if (!signupUsername.trim() || !signupEmail.trim()) {
			error = 'Please fill in all fields';
			return;
		}
		
		if (signupUsername.length < 3 || signupUsername.length > 20) {
			error = 'Username must be 3-20 characters';
			return;
		}
		
		if (!/^[a-zA-Z]/.test(signupUsername)) {
			error = 'Username must start with a letter';
			return;
		}
		
		if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(signupUsername)) {
			error = 'Username can only contain letters, numbers, and underscore';
			return;
		}
		
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupEmail)) {
			error = 'Please enter a valid email address';
			return;
		}
		
		try {
			loading = true;
			error = null;
			
			const response = await fetch('/api/auth/signup', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ 
					username: signupUsername.trim(),
					email: signupEmail.trim()
				})
			});
			
			const data = await response.json();
			
			if (data.success) {
				dispatch('login', data.user);
				closeModal();
			} else {
				error = data.error;
			}
		} catch (err) {
			console.error('Signup error:', err);
			error = 'Signup failed. Please try again.';
		} finally {
			loading = false;
		}
	}
	
	function handleKeydown(event) {
		if (event.key === 'Escape' && !loading) {
			closeModal();
		}
	}
</script>

<svelte:window on:keydown={handleKeydown} />

{#if show}
	<div class="modal-overlay" on:click={closeModal}>
		<div class="modal-container" on:click|stopPropagation>
			<button class="close-btn" on:click={closeModal} disabled={loading}>
				✕
			</button>
			
			<div class="modal-content">
				<div class="auth-header">
					<h1>🎮 Life Tracker</h1>
					<p>Track your daily progress with style</p>
				</div>
				
				<div class="tabs">
					<button 
						class="tab" 
						class:active={activeTab === 'login'}
						on:click={() => switchTab('login')}
						disabled={loading}
					>
						Login
					</button>
					<button 
						class="tab" 
						class:active={activeTab === 'signup'}
						on:click={() => switchTab('signup')}
						disabled={loading}
					>
						Sign Up
					</button>
				</div>
				
				{#if error}
					<div class="error-message">
						❌ {error}
					</div>
				{/if}
				
				{#if activeTab === 'login'}
					<form class="auth-form" on:submit|preventDefault={handleLogin}>
						<h2>Welcome Back!</h2>
						<p class="form-subtitle">Enter your username to continue</p>
						
						<div class="form-group">
							<label for="login-username">Username</label>
							<input 
								id="login-username"
								type="text" 
								class="input" 
								bind:value={loginUsername}
								placeholder="Enter your username"
								disabled={loading}
								autocomplete="username"
								required
							/>
						</div>
						
						<button 
							type="submit" 
							class="btn btn-primary btn-large" 
							disabled={loading}
						>
							{loading ? 'Logging in...' : 'Login'}
						</button>
						
						<p class="switch-text">
							Don't have an account? 
							<button 
								type="button" 
								class="link-btn" 
								on:click={() => switchTab('signup')}
								disabled={loading}
							>
								Sign up
			</button>
						</p>
					</form>
				{:else}
					<form class="auth-form" on:submit|preventDefault={handleSignup}>
						<h2>Create Account</h2>
						<p class="form-subtitle">Start tracking your progress today</p>
						
						<div class="form-group">
							<label for="signup-username">Username</label>
							<input 
								id="signup-username"
								type="text" 
								class="input" 
								bind:value={signupUsername}
								placeholder="Choose a username"
								disabled={loading}
								autocomplete="username"
								required
							/>
							<small>3-20 characters, letters, numbers, and underscore only</small>
						</div>
						
						<div class="form-group">
							<label for="signup-email">Email</label>
							<input 
								id="signup-email"
								type="email" 
								class="input" 
								bind:value={signupEmail}
								placeholder="Enter your email"
								disabled={loading}
								autocomplete="email"
								required
							/>
						</div>
						
						<button 
							type="submit" 
							class="btn btn-success btn-large" 
							disabled={loading}
						>
							{loading ? 'Creating Account...' : 'Create Account'}
						</button>
						
						<p class="switch-text">
							Already have an account? 
							<button 
								type="button" 
								class="link-btn" 
								on:click={() => switchTab('login')}
								disabled={loading}
							>
								Login
							</button>
						</p>
					</form>
				{/if}
				
				<div class="features-preview">
					<div class="feature-item">
						<span class="feature-icon">📊</span>
						<span>Interactive Heatmap</span>
					</div>
					<div class="feature-item">
						<span class="feature-icon">🏆</span>
						<span>Achievements & XP</span>
					</div>
					<div class="feature-item">
						<span class="feature-icon">📈</span>
						<span>Analytics Dashboard</span>
					</div>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.8);
		backdrop-filter: blur(4px);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		padding: 1rem;
		animation: fadeIn 0.2s ease;
	}
	
	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	
	.modal-container {
		background: var(--bg-primary);
		border: 4px solid var(--border);
		border-radius: 24px;
		box-shadow: 12px 12px 0 0 var(--shadow);
		width: 100%;
		max-width: 500px;
		max-height: 90vh;
		overflow-y: auto;
		position: relative;
		animation: slideUp 0.3s ease;
	}
	
	@keyframes slideUp {
		from {
			transform: translateY(20px);
			opacity: 0;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}
	
	.close-btn {
		position: absolute;
		top: 1rem;
		right: 1rem;
		background: var(--error);
		border: 3px solid var(--border);
		border-radius: 50%;
		width: 40px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		font-size: 1.5rem;
		font-weight: bold;
		color: white;
		transition: all 0.2s ease;
		z-index: 10;
	}
	
	.close-btn:hover {
		transform: rotate(90deg) scale(1.1);
	}
	
	.close-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	
	.modal-content {
		padding: 2rem;
	}
	
	.auth-header {
		text-align: center;
		margin-bottom: 2rem;
	}
	
	.auth-header h1 {
		font-size: 2.5rem;
		margin-bottom: 0.5rem;
		color: var(--text-primary);
	}
	
	.auth-header p {
		color: var(--text-secondary);
		font-size: 1rem;
	}
	
	.tabs {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 2rem;
		background: var(--bg-secondary);
		border: 3px solid var(--border);
		border-radius: 16px;
		padding: 0.5rem;
	}
	
	.tab {
		flex: 1;
		background: transparent;
		border: none;
		border-radius: 12px;
		padding: 0.75rem 1rem;
		font-size: 1rem;
		font-weight: bold;
		color: var(--text-secondary);
		cursor: pointer;
		transition: all 0.2s ease;
	}
	
	.tab:hover {
		color: var(--text-primary);
	}
	
	.tab.active {
		background: var(--accent);
		color: var(--text-primary);
		box-shadow: 3px 3px 0 0 var(--shadow);
	}
	
	.tab:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	
	.error-message {
		background: var(--error);
		color: white;
		padding: 1rem;
		border-radius: 12px;
		margin-bottom: 1.5rem;
		text-align: center;
		font-weight: bold;
		border: 3px solid var(--border);
		animation: shake 0.3s ease;
	}
	
	@keyframes shake {
		0%, 100% { transform: translateX(0); }
		25% { transform: translateX(-10px); }
		75% { transform: translateX(10px); }
	}
	
	.auth-form {
		margin-bottom: 2rem;
	}
	
	.auth-form h2 {
		font-size: 1.8rem;
		margin-bottom: 0.5rem;
		text-align: center;
		color: var(--text-primary);
	}
	
	.form-subtitle {
		text-align: center;
		color: var(--text-secondary);
		margin-bottom: 2rem;
		font-size: 0.95rem;
	}
	
	.form-group {
		margin-bottom: 1.5rem;
	}
	
	.form-group label {
		display: block;
		margin-bottom: 0.5rem;
		font-weight: bold;
		color: var(--text-primary);
		font-size: 0.95rem;
	}
	
	.form-group small {
		display: block;
		margin-top: 0.5rem;
		color: var(--text-secondary);
		font-size: 0.8rem;
	}
	
	.input {
		background: var(--bg-card);
		border: 3px solid var(--border);
		border-radius: 12px;
		padding: 0.875rem 1rem;
		font-size: 1rem;
		color: var(--text-primary);
		width: 100%;
		transition: all 0.2s ease;
	}
	
	.input:focus {
		outline: none;
		box-shadow: 0 0 0 4px var(--accent);
		transform: translateY(-2px);
	}
	
	.input:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	
	.btn-large {
		width: 100%;
		padding: 1rem 1.5rem;
		font-size: 1.1rem;
		margin-bottom: 1rem;
	}
	
	.btn-primary {
		background: var(--accent);
	}
	
	.switch-text {
		text-align: center;
		color: var(--text-secondary);
		font-size: 0.9rem;
	}
	
	.link-btn {
		background: none;
		border: none;
		color: var(--accent);
		font-weight: bold;
		cursor: pointer;
		text-decoration: underline;
		padding: 0;
		font-size: inherit;
	}
	
	.link-btn:hover {
		color: var(--accent-hover);
	}
	
	.link-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	
	.features-preview {
		display: flex;
		justify-content: space-around;
		gap: 1rem;
		padding-top: 2rem;
		border-top: 3px solid var(--border);
	}
	
	.feature-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		text-align: center;
		font-size: 0.85rem;
		color: var(--text-secondary);
	}
	
	.feature-icon {
		font-size: 1.5rem;
	}
	
	@media (max-width: 768px) {
		.modal-container {
			max-width: 100%;
			max-height: 100vh;
			border-radius: 0;
			border: none;
		}
		
		.modal-content {
			padding: 1.5rem;
		}
		
		.auth-header h1 {
			font-size: 2rem;
		}
		
		.features-preview {
			flex-direction: column;
			gap: 0.75rem;
		}
		
		.feature-item {
			flex-direction: row;
			justify-content: center;
		}
	}
</style>
