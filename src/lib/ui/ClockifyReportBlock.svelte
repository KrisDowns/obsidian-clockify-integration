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

	onMount(() => {
		// --- DEBUGGING STEP ---
		// This will print the query object that the component receives.
		console.log('Query received by report block:', query);
		// --- END DEBUGGING ---

		const service = new ClockifyService(plugin.settings.clockifyApiKey);
		const workspaceId =
			query.workspace === 'learning'
				? plugin.settings.learningWorkspace
				: plugin.settings.workWorkspace;

		if (!workspaceId) {
			reportPromise = Promise.reject(new Error(`Workspace "${query.workspace}" is not configured.`));
		} else {
			if (query.queryType === 'list') {
				reportPromise = service.getDetailedReport(query, workspaceId);
			} else {
				reportPromise = service.getSummaryReport(query, workspaceId);
			}
		}
	});
</script>

{#if reportPromise}
	{#await reportPromise}
		<LoadingAnimation />
	{:then result}
		{#if query.queryType === 'summary'}
			<ClockifySummaryReport report={result} {query} />
		{:else if query.queryType === 'list'}
			<ClockifyListReport entries={result} {query} />
		{/if}
	{:catch error}
		<div class="clockify-error">
			<strong>Report Error:</strong>
			<p>{error.message}</p>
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
