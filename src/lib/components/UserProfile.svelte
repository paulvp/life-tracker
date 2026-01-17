<script>
	import { onMount } from 'svelte';
	import Toast from './Toast.svelte';
	
	export let userId;
	export let currentUser;
	export let show = false;
	
	let loading = false;
	let error = null;
	let userProfile = null;
	let editMode = false;
	
	// Form data
	let displayName = '';
	let profileImage = null;
	let imagePreview = null;
	
	// Toast notification
	let showToast = false;
	let toastMessage = '';
	let toastType = 'success';
	
	$: if (show && userId) {
		loadUserProfile();
	}
	
	async function loadUserProfile() {
		try {
			loading = true;
			error = null;
			
			const response = await fetch(`/api/user/profile?userId=${userId}`);
			const data = await response.json();
			
			if (data.success) {
				userProfile = data.profile;
				displayName = userProfile.display_name || userProfile.username;
			} else {
				throw new Error(data.error);
			}
			
		} catch (err) {
			console.error('Profile error:', err);
			error = err.message;
		} finally {
			loading = false;
		}
	}
	
	function close() {
		show = false;
		editMode = false;
		imagePreview = null;
		profileImage = null;
	}
	
	function startEdit() {
		editMode = true;
		displayName = userProfile.display_name || userProfile.username;
	}
	
	function cancelEdit() {
		editMode = false;
		displayName = userProfile.display_name || userProfile.username;
		imagePreview = null;
		profileImage = null;
	}
	
	function handleImageChange(event) {
		const file = event.target.files[0];
		if (file) {
			if (file.size > 5 * 1024 * 1024) { // 5MB limit
				showToastNotification('Image must be smaller than 5MB', 'error');
				return;
			}
			
			profileImage = file;
			const reader = new FileReader();
			reader.onload = (e) => {
				imagePreview = e.target.result;
			};
			reader.readAsDataURL(file);
		}
	}
	
	async function saveProfile() {
		try {
			loading = true;
			error = null;
			
			const formData = new FormData();
			formData.append('userId', userId);
			formData.append('displayName', displayName.trim());
			
			if (profileImage) {
				formData.append('profileImage', profileImage);
			}
			
			const response = await fetch('/api/user/profile', {
				method: 'POST',
				body: formData
			});
			
			const data = await response.json();
			
			if (data.success) {
				userProfile = data.profile;
				editMode = false;
				imagePreview = null;
				profileImage = null;
				showToastNotification('Profile updated successfully!');
				
				// Update current user in parent component
				if (currentUser) {
					currentUser.display_name = userProfile.display_name;
					currentUser.profile_image = userProfile.profile_image;
				}
			} else {
				throw new Error(data.error);
			}
			
		} catch (err) {
			console.error('Save profile error:', err);
			error = err.message;
			showToastNotification('Failed to update profile', 'error');
		} finally {
			loading = false;
		}
	}
	
	function showToastNotification(message, type = 'success') {
		toastMessage = message;
		toastType = type;
		showToast = true;
	}
	
	function getRatingColor(rating) {
		if (rating >= 4.5) return '#4ade80'; // green
		if (rating >= 3.5) return '#fbbf24'; // yellow
		if (rating >= 2.5) return '#fb923c'; // orange
		return '#ef4444'; // red
	}
	
	function getRatingStars(rating) {
		const fullStars = Math.floor(rating);
		const hasHalfStar = rating % 1 >= 0.5;
		let stars = '⭐'.repeat(fullStars);
		if (hasHalfStar) stars += '✨';
		return stars || '☆☆☆☆☆';
	}
</script>

{#if show}
	<div class="modal-overlay" on:click={close} role="dialog" aria-modal="true">
		<div class="profile-modal" on:click|stopPropagation>
			<div class="modal-header">
				<h2>👤 User Profile</h2>
				<button class="close-btn" on:click={close} aria-label="Close profile">×</button>
			</div>
			
			{#if loading}
				<div class="loading">
					<div class="spinner"></div>
					<p>Loading profile...</p>
				</div>
			{:else if error}
				<div class="error">
					<p>❌ {error}</p>
					<button class="btn" on:click={loadUserProfile}>Retry</button>
				</div>
			{:else if userProfile}
				<div class="profile-content">
					<div class="profile-header">
						<div class="profile-image-section">
							{#if editMode && imagePreview}
								<img src={imagePreview} alt="Profile preview" class="profile-image" />
							{:else if userProfile.profile_image}
								<img src={userProfile.profile_image} alt="Profile" class="profile-image" />
							{:else}
								<div class="profile-placeholder">
									{userProfile.username.charAt(0).toUpperCase()}
								</div>
							{/if}
							
							{#if editMode}
								<label class="image-upload-btn">
									📷 Change Photo
									<input 
										type="file" 
										accept="image/*" 
										on:change={handleImageChange}
										style="display: none;"
									/>
								</label>
							{/if}
						</div>
						
						<div class="profile-info">
							{#if editMode}
								<div class="form-group">
									<label for="displayName">Display Name</label>
									<input 
										id="displayName"
										type="text" 
										class="input" 
										bind:value={displayName}
										placeholder="Enter display name"
										maxlength="50"
									/>
									<small>This name will be visible to other users</small>
								</div>
							{:else}
								<h3>{userProfile.display_name || userProfile.username}</h3>
								<p class="username">@{userProfile.username}</p>
							{/if}
							
							<div class="user-rating">
								<div class="rating-display">
									<span class="rating-stars">{getRatingStars(userProfile.rating || 0)}</span>
									<span class="rating-value" style="color: {getRatingColor(userProfile.rating || 0)}">
										{(userProfile.rating || 0).toFixed(1)}
									</span>
								</div>
								<p class="rating-description">Overall Performance Rating</p>
							</div>
						</div>
					</div>
					
					<div class="profile-stats">
						<h4>📊 Profile Statistics</h4>
						<div class="stats-grid">
							<div class="stat-item">
								<div class="stat-value">{userProfile.level || 1}</div>
								<div class="stat-label">Level</div>
							</div>
							<div class="stat-item">
								<div class="stat-value">{userProfile.total_points || 0}</div>
								<div class="stat-label">Total Points</div>
							</div>
							<div class="stat-item">
								<div class="stat-value">{userProfile.total_entries || 0}</div>
								<div class="stat-label">Entries</div>
							</div>
							<div class="stat-item">
								<div class="stat-value">{userProfile.current_streak || 0}</div>
								<div class="stat-label">Current Streak</div>
							</div>
							<div class="stat-item">
								<div class="stat-value">{userProfile.longest_streak || 0}</div>
								<div class="stat-label">Best Streak</div>
							</div>
							<div class="stat-item">
								<div class="stat-value">{userProfile.achievements_count || 0}</div>
								<div class="stat-label">Achievements</div>
							</div>
						</div>
					</div>
					
					<div class="profile-details">
						<h4>📋 Account Details</h4>
						<div class="details-list">
							<div class="detail-item">
								<span class="detail-label">Email:</span>
								<span class="detail-value">{userProfile.email}</span>
							</div>
							<div class="detail-item">
								<span class="detail-label">Member since:</span>
								<span class="detail-value">{new Date(userProfile.created_at).toLocaleDateString()}</span>
							</div>
							<div class="detail-item">
								<span class="detail-label">Last active:</span>
								<span class="detail-value">{userProfile.last_login ? new Date(userProfile.last_login).toLocaleDateString() : 'Never'}</span>
							</div>
						</div>
					</div>
					
					<div class="profile-actions">
						{#if editMode}
							<button class="btn btn-success" on:click={saveProfile} disabled={loading}>
								{loading ? 'Saving...' : 'Save Changes'}
							</button>
							<button class="btn" on:click={cancelEdit} disabled={loading}>
								Cancel
							</button>
						{:else}
							<button class="btn btn-primary" on:click={startEdit}>
								✏️ Edit Profile
							</button>
						{/if}
					</div>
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
	
	.profile-modal {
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
	
	.profile-content {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}
	
	.profile-header {
		display: flex;
		gap: 2rem;
		align-items: flex-start;
	}
	
	.profile-image-section {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	
	.profile-image {
		width: 120px;
		height: 120px;
		border-radius: 50%;
		object-fit: cover;
		border: 3px solid var(--border);
		box-shadow: 4px 4px 0 0 var(--shadow);
	}
	
	.profile-placeholder {
		width: 120px;
		height: 120px;
		border-radius: 50%;
		background: var(--accent);
		border: 3px solid var(--border);
		box-shadow: 4px 4px 0 0 var(--shadow);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 3rem;
		font-weight: bold;
		color: white;
	}
	
	.image-upload-btn {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 8px;
		padding: 0.5rem 1rem;
		cursor: pointer;
		font-size: 0.9rem;
		transition: all 0.2s ease;
	}
	
	.image-upload-btn:hover {
		background: var(--accent);
		transform: translate(1px, 1px);
	}
	
	.profile-info {
		flex: 1;
	}
	
	.profile-info h3 {
		margin: 0 0 0.5rem 0;
		font-size: 1.5rem;
		color: var(--text-primary);
	}
	
	.username {
		margin: 0 0 1rem 0;
		color: var(--text-secondary);
		font-size: 1rem;
	}
	
	.user-rating {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 8px;
		padding: 1rem;
	}
	
	.rating-display {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}
	
	.rating-stars {
		font-size: 1.2rem;
	}
	
	.rating-value {
		font-size: 1.5rem;
		font-weight: bold;
	}
	
	.rating-description {
		margin: 0;
		font-size: 0.9rem;
		color: var(--text-secondary);
	}
	
	.form-group {
		margin-bottom: 1rem;
	}
	
	.form-group label {
		display: block;
		margin-bottom: 0.5rem;
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.form-group small {
		display: block;
		margin-top: 0.25rem;
		color: var(--text-secondary);
		font-size: 0.8rem;
	}
	
	.profile-stats h4,
	.profile-details h4 {
		margin-bottom: 1rem;
		color: var(--text-primary);
	}
	
	.stats-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
	}
	
	.stat-item {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 8px;
		padding: 1rem;
		text-align: center;
	}
	
	.stat-value {
		display: block;
		font-size: 1.5rem;
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.stat-label {
		font-size: 0.8rem;
		color: var(--text-secondary);
		margin-top: 0.25rem;
	}
	
	.details-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	
	.detail-item {
		display: flex;
		justify-content: space-between;
		padding: 0.5rem;
		background: var(--bg-secondary);
		border-radius: 6px;
	}
	
	.detail-label {
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.detail-value {
		color: var(--text-secondary);
	}
	
	.profile-actions {
		display: flex;
		gap: 1rem;
		justify-content: center;
	}
	
	@media (max-width: 768px) {
		.profile-modal {
			padding: 1rem;
			margin: 0.5rem;
		}
		
		.profile-header {
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		
		.stats-grid {
			grid-template-columns: repeat(2, 1fr);
		}
		
		.profile-actions {
			flex-direction: column;
		}
	}
</style>