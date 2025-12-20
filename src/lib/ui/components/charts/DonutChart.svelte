<script lang="ts">
	export let segments: { label: string; value: number; color: string }[];
	export let total: number;

	const circumference = 2 * Math.PI * 40; // 2 * pi * r

	let offset = 0;
	const chartSegments = segments.map((segment) => {
		const percentage = (segment.value / total) * 100;
		const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
		const strokeOffset = -offset;
		offset += (percentage / 100) * circumference;
		return { ...segment, strokeDasharray, strokeOffset };
	});
</script>

<div class="donut-chart-container">
	<svg viewBox="0 0 100 100" class="donut-chart">
		<circle class="donut-hole" cx="50" cy="50" r="40" fill="transparent" />
		<circle class="donut-ring" cx="50" cy="50" r="40" fill="transparent" stroke-width="12" />
		{#each chartSegments as segment}
			<circle
				class="donut-segment"
				cx="50"
				cy="50"
				r="40"
				fill="transparent"
				stroke-width="12"
				stroke-dasharray={segment.strokeDasharray}
				stroke-dashoffset={segment.strokeOffset}
				stroke={segment.color || '#ccc'}
			/>
		{/each}
	</svg>
</div>

<style>
	.donut-chart-container {
		width: 120px;
		height: 120px;
	}
	.donut-chart {
		transform: rotate(-90deg);
	}
	.donut-ring {
		stroke: var(--background-modifier-border);
	}
	.donut-segment {
		transition: stroke-dasharray 0.3s ease;
	}
</style>
