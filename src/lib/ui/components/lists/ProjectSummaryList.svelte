<script lang="ts">
	import { millisecondsToTimeString } from '../../../util/millisecondsToTimeString';

	import { earnings } from '../../../util/formatCurrency';
	import type { LocalReport } from '../../../reports/localReport';

	export let projects: LocalReport['groups'];
	export let paid: boolean;
	export let groupBy: string;
	export let totalTime: number;
</script>

<div class="project-summary-list">
	<!-- Header Row -->
	<div class="list-header">
		<div class="project-col">{groupBy === 'tag' ? 'Tag' : groupBy === 'client' ? 'Client' : 'Project'}</div>
		{#if paid}<div class="time-col">Earnings</div>{/if}
		<div class="time-col">Time</div>
		<div class="percent-col">Percent</div>
	</div>

	<!-- Data Rows -->
	{#if projects.length > 0}
		{#each projects as project}
			<div class="list-row">
				<div class="project-col">
					<span class="project-color-dot" style="background-color: {project.color || '#9A9A9A'}" />
					<span class="project-name">{project.name}</span>
					{#if project.client}
						<span class="client-name">&bull; {project.client}</span>
					{/if}
				</div>
				{#if paid}<div class="time-col">{earnings(project)}</div>{/if}
				<div class="time-col">{millisecondsToTimeString(project.time)}</div>
				<div class="percent-col">{((project.time / totalTime) * 100).toFixed(1)}%</div>
			</div>
		{/each}
	{:else}
		<div class="no-entries">No time entries found for this period.</div>
	{/if}
</div>

<style>
	.project-summary-list {
		width: 100%;
		overflow-x: auto;
	}
	.list-header,
	.list-row {
		display: flex;
		align-items: baseline;
		min-width: 28rem;
		padding: 0.5rem 0.25rem;
		border-bottom: 1px solid var(--background-modifier-border);
		/* This is the key change: Use 'gap' for spacing */
		gap: 1rem;
	}

	.list-header {
		font-weight: 600;
		color: var(--text-muted);
		padding-bottom: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-size: 0.8rem;
		border-bottom-width: 2px;
	}

	/* Column Sizing */
	.project-col {
		flex: 1;
		display: flex;
		align-items: center;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		min-width: 0;
	}
	.time-col {
		width: 100px;
		text-align: right;
		font-family: var(--font-monospace);
		flex-shrink: 0;
		/* Removed padding-left from here */
	}
	.percent-col {
		width: 70px;
		text-align: right;
		font-family: var(--font-monospace);
		flex-shrink: 0;
		/* Removed padding-left from here */
	}

	/* Project Name styling */
	.project-color-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		margin-right: 0.75rem;
		flex-shrink: 0;
	}
	.client-name {
		color: var(--text-muted);
		margin-left: 0.5rem;
	}
	.no-entries {
		text-align: center;
		padding: 2rem;
		color: var(--text-muted);
		font-style: italic;
	}
</style>
