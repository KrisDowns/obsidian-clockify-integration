<script lang="ts">
	import { onMount } from 'svelte';
	import type ClockifyReportsPlugin from '../../main';
	import type { ReportQuery } from '../reports/ReportQuery';
	import { ClockifyService } from '../services/ClockifyService';
	import LoadingAnimation from './components/LoadingAnimation.svelte';
	import ClockifySummaryReport from './ClockifySummaryReport.svelte';
	import ClockifyListReport from './ClockifyListReport.svelte';

	export let plugin: ClockifyReportsPlugin;
	export let query: ReportQuery;

	let reportPromise: Promise<any>;

	onMount(refresh);

	function refresh() {

		const service = new ClockifyService(plugin.settings.clockifyApiKey);
		const workspaceId =
			query.workspace === 'learning'
				? plugin.settings.learningWorkspace
				: plugin.settings.workWorkspace;

		if (!workspaceId) {
			reportPromise = Promise.reject(new Error(`Workspace "${query.workspace}" is not configured.`));
		} else {
			reportPromise = service.getReport(query, workspaceId, plugin.settings.workWorkspace);
		}
	}
</script>

{#if reportPromise}
	{#await reportPromise}
		<LoadingAnimation />
	{:then result}
		{#if query.queryType === 'summary'}
			<ClockifySummaryReport report={result} {query} />
		{:else if query.queryType === 'list'}
			<ClockifyListReport report={result} {query} />
		{/if}
		{#if query.queryType === 'list' && query.interval.start.isSame(query.interval.end, 'day')}
			<button type="button" on:click={refresh}>Refresh Clockify</button>
		{/if}
	{:catch}
		<div class="clockify-error">
			<strong>Report Error:</strong>
			<p>Check your API key, workspace settings and Clockify request limits.</p>
			<button type="button" on:click={refresh}>Retry</button>
		</div>
	{/await}
{/if}

<style>
	.clockify-error {
		padding: 1rem;
		border: 1px solid var(--background-modifier-border);
		border-radius: var(--radius-m);
		background-color: var(--background-secondary-alt);
	}
</style>
