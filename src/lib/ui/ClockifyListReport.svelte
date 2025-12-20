<script lang="ts">
	import type { ReportQuery } from '../reports/ReportQuery';
	import type { TimeEntry } from '../services/ClockifyService';
	import { millisecondsToTimeString } from '../util/millisecondsToTimeString';
	import { parseISODuration } from '../util/parseISODuration';
	import { formatCurrency } from '../util/formatCurrency';
	import ReportBlockHeader from './components/ReportBlockHeader.svelte';

	export let entries: TimeEntry[];
	export let query: ReportQuery;

	const totalTime = entries.reduce((sum, entry) => sum + parseISODuration(entry.timeInterval.duration), 0);
	const totalTimeString = millisecondsToTimeString(totalTime);

	function calculateEntryEarnings(entry: TimeEntry): number {
		if (!entry.billable || !entry.project?.billable || !entry.project.hourlyRate) {
			return 0;
		}
		const hours = parseISODuration(entry.timeInterval.duration) / (1000 * 60 * 60);
		const rate = entry.project.hourlyRate.amount;
		return (rate / 100) * hours;
	}

	function calculateProjectEarnings(projectEntries: TimeEntry[]): number {
		return projectEntries.reduce((sum, e) => sum + calculateEntryEarnings(e), 0);
	}

	const totalEarnings = entries.reduce((sum, e) => sum + calculateEntryEarnings(e), 0);
	const totalEarningsString = totalEarnings > 0 ? formatCurrency(totalEarnings * 100, entries.find(e => e.project?.hourlyRate?.currency)?.project.hourlyRate.currency) : '';

	const entriesByProject: { [key: string]: TimeEntry[] } = {};
	for (const entry of entries) {
		const projectId = entry.project?.id || 'no-project';
		if (!entriesByProject[projectId]) {
			entriesByProject[projectId] = [];
		}
		entriesByProject[projectId].push(entry);
	}
</script>

<div class="clockify-report-view">
	<ReportBlockHeader title={query.title} totalTracked={totalTimeString} totalEarned={totalEarningsString} />

	<div class="list-report-body">
		{#if entries.length > 0}
			{#each Object.values(entriesByProject) as projectEntries (projectEntries[0].project?.id || 'no-project')}
				{@const project = projectEntries[0].project}
				{@const projectTotalTime = projectEntries.reduce((sum, e) => sum + parseISODuration(e.timeInterval.duration), 0)}
				{@const projectTotalEarnings = calculateProjectEarnings(projectEntries)}

				<div class="project-header-row">
					<div class="project-name">
						{#if project}
							<span class="project-color-dot" style="background-color: {project.color || '#9A9A9A'}" />
							{project.name}
						{:else}
							No Project
						{/if}
					</div>
					<!-- This new container groups the totals -->
					<div class="project-totals">
						<div class="earned">{formatCurrency(projectTotalEarnings * 100, project?.hourlyRate?.currency)}</div>
						<div class="duration">{millisecondsToTimeString(projectTotalTime)}</div>
					</div>
				</div>

				{#each projectEntries as entry (entry.id)}
					<div class="time-entry-row">
						<div class="description">{entry.description || '(no description)'}</div>
						<div class="tags">
							{#each entry.tags || [] as tag (tag.id)}
								<span class="tag-item">{tag.name}</span>
							{/each}
						</div>
						<div class="earned-indicator">
							{#if entry.billable}
								<span title="Billable">✓</span>
							{/if}
						</div>
						<div class="duration">{millisecondsToTimeString(parseISODuration(entry.timeInterval.duration))}</div>
					</div>
				{/each}
			{/each}
		{:else}
			<div class="no-entries">No time entries found for this period.</div>
		{/if}
	</div>
</div>

<style>
	.list-report-body { margin-top: 1rem; max-height: 400px; overflow-y: auto; padding-right: 0.5rem; }
	.project-header-row, .time-entry-row { display: flex; align-items: center; padding: 0.5rem 0.25rem; border-bottom: 1px solid var(--background-modifier-border); }

	.project-header-row {
		font-weight: 600;
		font-size: var(--font-ui-normal);
		position: sticky;
		top: 0;
		background: var(--background-primary);
		z-index: 1;
		/* This is the key change to the layout */
		justify-content: space-between;
	}

	.project-totals {
		display: flex;
		align-items: baseline;
		gap: 1.5rem; /* This now controls the space between the two totals */
		flex-shrink: 0; /* Prevents the totals from shrinking */
	}

	.project-color-dot { width: 10px; height: 10px; border-radius: 50%; margin-right: 0.5rem; }
	.project-name { flex-grow: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.time-entry-row { padding-left: 1.5rem; font-size: var(--font-ui-small); color: var(--text-muted); gap: 1rem; }
	.description { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.tags { display: flex; gap: 0.5rem; }
	.tag-item { background-color: var(--background-modifier-hover); padding: 0.1rem 0.4rem; border-radius: var(--radius-s); font-size: 0.7rem; }
	.duration, .earned { font-family: var(--font-monospace); color: var(--text-normal); flex-shrink: 0; }
	.earned { width: auto; /* Allow width to be flexible */ text-align: right; }
	.earned-indicator { width: 20px; text-align: center; color: var(--text-success); }
	.duration { width: 80px; text-align: right; }
	.no-entries { text-align: center; padding: 2rem; color: var(--text-muted); font-style: italic; }
</style>
