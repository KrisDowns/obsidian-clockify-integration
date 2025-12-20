<script lang="ts">
	import type { ReportQuery } from '../reports/ReportQuery';
	import { millisecondsToTimeString } from '../util/millisecondsToTimeString';
	import ReportBlockHeader from './components/ReportBlockHeader.svelte';
	import ProjectSummaryList from './components/lists/ProjectSummaryList.svelte';

	export let report: any;
	export let query: ReportQuery;

	// This is the safeguard. If report is null or doesn't have total_grand,
	// we provide safe default values.
	const totalTime = report?.total_grand || 0;
	const totalTimeString = millisecondsToTimeString(totalTime);

	// We also safeguard the data array.
	const sortedProjects = [...(report?.data || [])].sort((a, b) => b.time - a.time);
</script>

<div class="clockify-report-view">
	<ReportBlockHeader title={query.title} totalTracked={totalTimeString} />

	<div class="report-body">
		<ProjectSummaryList projects={sortedProjects} {totalTime} />
	</div>
</div>

<style>
	.report-body {
		margin-top: 1.5rem;
	}
</style>
