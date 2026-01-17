// @ts-nocheck
// Heatmap utility functions

export function generateYearGrid(year = new Date().getFullYear()) {
	const startDate = new Date(year, 0, 1);
	const endDate = new Date(year, 11, 31);
	
	// Find the first Monday of the year (or the Monday before if year doesn't start on Monday)
	const firstDay = new Date(startDate);
	const dayOfWeek = firstDay.getDay();
	const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Monday = 0
	firstDay.setDate(firstDay.getDate() - daysToSubtract);
	
	const grid = [];
	const currentDate = new Date(firstDay);
	
	// Generate 53 weeks to ensure we cover the full year
	for (let week = 0; week < 53; week++) {
		const weekData = [];
		for (let day = 0; day < 7; day++) {
			const dateStr = currentDate.toISOString().split('T')[0];
			const isCurrentYear = currentDate.getFullYear() === year;
			
			weekData.push({
				date: dateStr,
				dayOfWeek: day,
				week: week,
				isCurrentYear,
				month: currentDate.getMonth(),
				dayOfMonth: currentDate.getDate()
			});
			
			currentDate.setDate(currentDate.getDate() + 1);
		}
		grid.push(weekData);
	}
	
	return grid;
}

export function getMonthLabels() {
	return [
		'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
		'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
	];
}

export function getDayLabels() {
	return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
}

/**
 * @param {string} level
 * @param {'light' | 'dark'} theme
 * @returns {string}
 */
export function getLevelColor(level, theme = 'light') {
	const colors = {
		light: {
			empty: '#F3F4F6',
			low: '#FCD34D',
			medium: '#FB923C',
			high: '#4ADE80'
		},
		dark: {
			empty: '#374151',
			low: '#FCD34D',
			medium: '#FB923C',
			high: '#4ADE80'
		}
	};
	
	const themeColors = colors[theme] || colors.light;
	return themeColors[level] || themeColors.empty;
}

/**
 * @param {string} currentLevel
 * @returns {string}
 */
export function getNextLevel(currentLevel) {
	const levels = ['empty', 'low', 'medium', 'high'];
	const currentIndex = levels.indexOf(currentLevel);
	const nextIndex = (currentIndex + 1) % levels.length;
	return levels[nextIndex];
}

/**
 * @param {string} dateStr
 * @returns {string}
 */
export function formatDate(dateStr) {
	const date = new Date(dateStr);
	return date.toLocaleDateString('en-US', {
		weekday: 'short',
		year: 'numeric',
		month: 'short',
		day: 'numeric'
	});
}

/**
 * @param {Function} func
 * @param {number} wait
 * @returns {Function}
 */
export function debounce(func, wait) {
	/**
	 * @type {string | number | NodeJS.Timeout | undefined}
	 */
	let timeout;
	return function executedFunction(/** @type {any[]} */ ...args) {
		const later = () => {
			clearTimeout(timeout);
			func(...args);
		};
		clearTimeout(timeout);
		timeout = setTimeout(later, wait);
	};
}