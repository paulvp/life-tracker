<script>
	import { createEventDispatcher } from 'svelte';
	import { getLevelColor, formatDate } from '$lib/utils/heatmapHelpers.js';
	
	export let date;
	export let level = 'empty';
	export let tracker = 'day';
	export let isCurrentYear = true;
	export let theme = 'light';
	
	const dispatch = createEventDispatcher();
	
	let showTooltip = false;
	let tooltipX = 0;
	let tooltipY = 0;
	
	function handleClick() {
		if (isCurrentYear) {
			dispatch('click', { date, currentLevel: level });
		}
	}
	
	function handleMouseEnter(event) {
		showTooltip = true;
		tooltipX = event.clientX;
		tooltipY = event.clientY;
	}
	
	function handleMouseLeave() {
		showTooltip = false;
	}
	
	function handleMouseMove(event) {
		tooltipX = event.clientX;
		tooltipY = event.clientY;
	}
	
	$: cellColor = getLevelColor(level, theme);
	$: isClickable = isCurrentYear;
	$: isToday = date === new Date().toISOString().split('T')[0];
</script>

<div 
	class="heatmap-cell" 
	class:clickable={isClickable}
	class:current-year={isCurrentYear}
	class:today={isToday}
	style="background-color: {cellColor}"
	on:click={handleClick}
	on:keydown={(e) => (e.key === 'Enter' || e.key === ' ') && isClickable && handleClick()}
	on:mouseenter={handleMouseEnter}
	on:mouseleave={handleMouseLeave}
	on:mousemove={handleMouseMove}
	role="button"
	tabindex={isClickable ? 0 : -1}
	aria-label="Date: {formatDate(date)}, Level: {level}"
>
</div>

{#if showTooltip}
	<div 
		class="tooltip" 
		style="left: {tooltipX + 10}px; top: {tooltipY - 40}px"
	>
		<div class="tooltip-date">{formatDate(date)}</div>
		<div class="tooltip-level">
			{tracker}: <span class="level-badge level-{level}">{level}</span>
		</div>
	</div>
{/if}

<style>
	.heatmap-cell {
		width: 12px;
		height: 12px;
		border: 1px solid var(--border);
		border-radius: 2px;
		transition: all 0.2s ease;
		position: relative;
	}
	
	.heatmap-cell.clickable {
		cursor: pointer;
	}
	
	.heatmap-cell.clickable:hover {
		transform: scale(1.3);
		border-width: 2px;
		z-index: 10;
		box-shadow: 2px 2px 0 0 var(--shadow);
	}
	
	.heatmap-cell.clickable:active {
		transform: scale(1.1);
		box-shadow: 1px 1px 0 0 var(--shadow);
	}
	
	.heatmap-cell:not(.current-year) {
		opacity: 0.3;
	}
	
	.heatmap-cell.today {
		border-width: 3px;
		border-color: var(--accent);
		box-shadow: 0 0 0 2px var(--accent);
	}
	
	.heatmap-cell.today:hover {
		box-shadow: 0 0 0 2px var(--accent), 2px 2px 0 0 var(--shadow);
	}
	
	.tooltip {
		position: fixed;
		background: var(--bg-card);
		border: 2px solid var(--border);
		border-radius: 8px;
		padding: 0.5rem;
		font-size: 0.8rem;
		z-index: 1000;
		pointer-events: none;
		box-shadow: 4px 4px 0 0 var(--shadow);
		min-width: 120px;
	}
	
	.tooltip-date {
		font-weight: bold;
		margin-bottom: 0.25rem;
	}
	
	.tooltip-level {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	
	.level-badge {
		padding: 0.1rem 0.4rem;
		border-radius: 4px;
		font-size: 0.7rem;
		font-weight: bold;
		text-transform: capitalize;
	}
	
	.level-empty {
		background: #F3F4F6;
		color: #6B7280;
	}
	
	.level-low {
		background: #FCD34D;
		color: #000;
	}
	
	.level-medium {
		background: #FB923C;
		color: #000;
	}
	
	.level-high {
		background: #4ADE80;
		color: #000;
	}
	
	@media (max-width: 768px) {
		.heatmap-cell {
			width: 10px;
			height: 10px;
		}
		
		.tooltip {
			font-size: 0.7rem;
			padding: 0.4rem;
		}
	}
</style>