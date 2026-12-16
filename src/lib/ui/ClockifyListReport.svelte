<script lang="ts">
	import type { ReportQuery } from '../reports/ReportQuery';
	import { dailyProjects, type LocalReport } from '../reports/localReport';
	import { millisecondsToTimeString } from '../util/millisecondsToTimeString';
	import { earnings } from '../util/formatCurrency';
	import ReportBlockHeader from './components/ReportBlockHeader.svelte';

	export let report: LocalReport;
	export let query: ReportQuery;
	const totalTime = report.totals.time;
	const totalTimeString = millisecondsToTimeString(totalTime);
	const totalEarningsString = report.paid ? earnings(report.totals) : '';
	const daily = query.interval.start.isSame(query.interval.end, 'day');
	const projects = daily ? [...report.groups].sort((a,b) => b.time - a.time) : report.groups;
	const clients = [...new Set(projects.map(p => p.client).filter(Boolean))];
</script>

<div class="clockify-report-view">
	<ReportBlockHeader title={query.title} totalTracked={totalTimeString} totalEarned={totalEarningsString} />

	<div class="list-report-body">
		{#if report.groups.length > 0}
			{#each projects as project (project.id)}
				<div class="project-header-row">
					<div class="project-name">
						<span class="project-color-dot" style="background-color: {project.color || '#9A9A9A'}" />
						{project.name}
					</div>
					<div class="project-totals">
						{#if report.paid}<div class="earned">{earnings(project)}</div>{/if}
						<div class="duration">{millisecondsToTimeString(project.time)}</div>
					</div>
				</div>

				{#each project.entries as entry (entry.id)}
					<div class="time-entry-row">
						<div class="description">{entry.description || '(no description)'}</div>
						<div class="tags">
							{#each entry.tags || [] as tag (tag.id)}
								<span class="tag-item">{tag.name}</span>
							{/each}
						</div>
						{#if report.paid}<div class="earned">{earnings(entry)}</div>{/if}
						<div class="duration">{millisecondsToTimeString(entry.time)}</div>
					</div>
				{/each}
			{/each}
		{:else}
			<div class="no-entries">No time entries found for this period.</div>
		{/if}
	</div>
	{#if daily}
		<ul class="daily-totals">
			<li>Total hours for the day: <strong>{totalTimeString}</strong></li>
			{#if report.paid && clients.length}<li>Clients: {clients.join(', ')}</li>{/if}
			<li>{query.workspace === 'learning' ? 'Main topics / projects' : 'Main projects'}:
				{#each dailyProjects(projects, query.workspace) as project, i}
					{i ? ' · ' : ''}{project.name} ({millisecondsToTimeString(project.time)})
				{:else}
					None
				{/each}
			</li>
			{#if report.paid}<li>Money earned: <strong>{totalEarningsString || 'No completed entries'}</strong></li>{/if}
		</ul>
	{/if}
</div>

<style>
	.daily-totals { white-space: normal; overflow-wrap: anywhere; }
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
	.duration { width: 80px; text-align: right; }
	.no-entries { text-align: center; padding: 2rem; color: var(--text-muted); font-style: italic; }
</style>
