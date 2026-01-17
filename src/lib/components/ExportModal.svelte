<script>
	import { createEventDispatcher } from 'svelte';
	import Toast from './Toast.svelte';
	
	export let userId;
	export let show = false;
	
	const dispatch = createEventDispatcher();
	
	let selectedFormat = 'json';
	let includeAchievements = true;
	let includeStats = true;
	let startDate = '';
	let endDate = '';
	let exporting = false;
	
	// Toast notification
	let showToast = false;
	let toastMessage = '';
	let toastType = 'success';
	
	// Set default date range (current year)
	const now = new Date();
	const currentYear = now.getFullYear();
	startDate = `${currentYear}-01-01`;
	endDate = now.toISOString().split('T')[0];
	
	function close() {
		show = false;
		dispatch('close');
	}
	
	async function handleExport() {
		if (!userId) {
			showToastNotification('User ID is required', 'error');
			return;
		}
		
		try {
			exporting = true;
			
			// Build query parameters
			const params = new URLSearchParams({
				userId: userId.toString(),
				format: selectedFormat,
				includeAchievements: includeAchievements.toString(),
				includeStats: includeStats.toString()
			});
			
			if (startDate) params.append('startDate', startDate);
			if (endDate) params.append('endDate', endDate);
			
			// Make export request
			const response = await fetch(`/api/export?${params.toString()}`);
			
			if (!response.ok) {
				throw new Error(`Export failed: ${response.status}`);
			}
			
			// Get filename from Content-Disposition header or create default
			const contentDisposition = response.headers.get('Content-Disposition');
			let filename = `life-tracker-export-${userId}-${new Date().toISOString().split('T')[0]}.${selectedFormat}`;
			
			if (contentDisposition) {
				const filenameMatch = contentDisposition.match(/filename="(.+)"/);
				if (filenameMatch) {
					filename = filenameMatch[1];
				}
			}
			
			// Create blob and download
			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = filename;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			window.URL.revokeObjectURL(url);
			
			showToastNotification(`Export completed! Downloaded ${filename}`, 'success');
			close();
			
		} catch (error) {
			console.error('Export error:', error);
			showToastNotification(`Export failed: ${error.message}`, 'error');
		} finally {
			exporting = false;
		}
	}
	
	function showToastNotification(message, type = 'success') {
		toastMessage = message;
		toastType = type;
		showToast = true;
	}
	
	function setDateRange(range) {
		const now = new Date();
		const currentYear = now.getFullYear();
		
		switch (range) {
			case 'all':
				startDate = '';
				endDate = '';
				break;
			case 'year':
				startDate = `${currentYear}-01-01`;
				endDate = now.toISOString().split('T')[0];
				break;
			case 'month':
				const startOfMonth = new Date(currentYear, now.getMonth(), 1);
				startDate = startOfMonth.toISOString().split('T')[0];
				endDate = now.toISOString().split('T')[0];
				break;
			case 'week':
				const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
				startDate = weekAgo.toISOString().split('T')[0];
				endDate = now.toISOString().split('T')[0];
				break;
		}
	}
</script>

{#if show}
	<div class="modal-overlay" on:click={close} role="dialog" aria-modal="true">
		<div class="export-modal" on:click|stopPropagation>
			<div class="modal-header">
				<h2>📤 Export Your Data</h2>
				<button class="close-btn" on:click={close} aria-label="Close export">×</button>
			</div>
			
			<div class="export-form">
				<!-- Format Selection -->
				<div class="form-section">
					<h3>📄 Export Format</h3>
					<div class="format-options">
						<label class="format-option">
							<input 
								type="radio" 
								bind:group={selectedFormat} 
								value="json"
							/>
							<div class="format-card">
								<div class="format-icon">📋</div>
								<div class="format-name">JSON</div>
								<div class="format-desc">Complete data with metadata</div>
							</div>
						</label>
						
						<label class="format-option">
							<input 
								type="radio" 
								bind:group={selectedFormat} 
								value="csv"
							/>
							<div class="format-card">
								<div class="format-icon">📊</div>
								<div class="format-name">CSV</div>
								<div class="format-desc">Spreadsheet-friendly format</div>
							</div>
						</label>
					</div>
				</div>
				
				<!-- Date Range -->
				<div class="form-section">
					<h3>📅 Date Range</h3>
					<div class="date-range-presets">
						<button class="preset-btn" on:click={() => setDateRange('week')}>Last Week</button>
						<button class="preset-btn" on:click={() => setDateRange('month')}>This Month</button>
						<button class="preset-btn" on:click={() => setDateRange('year')}>This Year</button>
						<button class="preset-btn" on:click={() => setDateRange('all')}>All Time</button>
					</div>
					
					<div class="date-inputs">
						<div class="date-input-group">
							<label for="start-date">Start Date</label>
							<input 
								id="start-date"
								type="date" 
								bind:value={startDate}
								class="input"
							/>
						</div>
						<div class="date-input-group">
							<label for="end-date">End Date</label>
							<input 
								id="end-date"
								type="date" 
								bind:value={endDate}
								class="input"
							/>
						</div>
					</div>
				</div>
				
				<!-- Include Options -->
				<div class="form-section">
					<h3>📦 Include in Export</h3>
					<div class="include-options">
						<label class="checkbox-option">
							<input 
								type="checkbox" 
								bind:checked={includeAchievements}
							/>
							<span class="checkbox-label">🏆 Achievements</span>
						</label>
						
						<label class="checkbox-option">
							<input 
								type="checkbox" 
								bind:checked={includeStats}
							/>
							<span class="checkbox-label">📊 Statistics</span>
						</label>
					</div>
				</div>
				
				<!-- Export Button -->
				<div class="form-actions">
					<button 
						class="btn btn-success export-btn" 
						on:click={handleExport}
						disabled={exporting}
					>
						{#if exporting}
							<span class="spinner-small"></span>
							Exporting...
						{:else}
							📤 Export Data
						{/if}
					</button>
					<button class="btn" on:click={close}>Cancel</button>
				</div>
			</div>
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
	
	.export-modal {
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
		margin-bottom: 2rem;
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
	
	.export-form {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}
	
	.form-section h3 {
		margin: 0 0 1rem 0;
		color: var(--text-primary);
	}
	
	.format-options {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}
	
	.format-option {
		cursor: pointer;
	}
	
	.format-option input[type="radio"] {
		display: none;
	}
	
	.format-card {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 12px;
		padding: 1.5rem;
		text-align: center;
		transition: all 0.2s ease;
	}
	
	.format-option input[type="radio"]:checked + .format-card {
		background: var(--accent);
		box-shadow: 4px 4px 0 0 var(--shadow);
	}
	
	.format-card:hover {
		transform: translate(1px, 1px);
	}
	
	.format-icon {
		font-size: 2rem;
		margin-bottom: 0.5rem;
	}
	
	.format-name {
		font-weight: bold;
		font-size: 1.1rem;
		margin-bottom: 0.25rem;
		color: var(--text-primary);
	}
	
	.format-desc {
		font-size: 0.9rem;
		color: var(--text-secondary);
	}
	
	.date-range-presets {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 1rem;
		flex-wrap: wrap;
	}
	
	.preset-btn {
		background: var(--bg-secondary);
		border: 2px solid var(--border);
		border-radius: 8px;
		padding: 0.5rem 1rem;
		cursor: pointer;
		font-size: 0.9rem;
		transition: all 0.2s ease;
	}
	
	.preset-btn:hover {
		background: var(--accent);
		transform: translate(1px, 1px);
	}
	
	.date-inputs {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}
	
	.date-input-group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	
	.date-input-group label {
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.include-options {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	
	.checkbox-option {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		cursor: pointer;
	}
	
	.checkbox-option input[type="checkbox"] {
		width: 20px;
		height: 20px;
		cursor: pointer;
	}
	
	.checkbox-label {
		font-weight: bold;
		color: var(--text-primary);
	}
	
	.form-actions {
		display: flex;
		gap: 1rem;
		justify-content: center;
		margin-top: 1rem;
	}
	
	.export-btn {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	
	.spinner-small {
		width: 16px;
		height: 16px;
		border: 2px solid transparent;
		border-top: 2px solid currentColor;
		border-radius: 50%;
		animation: spin 1s linear infinite;
	}
	
	@keyframes spin {
		0% { transform: rotate(0deg); }
		100% { transform: rotate(360deg); }
	}
	
	@media (max-width: 768px) {
		.export-modal {
			padding: 1rem;
			margin: 0.5rem;
		}
		
		.format-options {
			grid-template-columns: 1fr;
		}
		
		.date-inputs {
			grid-template-columns: 1fr;
		}
		
		.date-range-presets {
			justify-content: center;
		}
		
		.form-actions {
			flex-direction: column;
		}
	}
</style>