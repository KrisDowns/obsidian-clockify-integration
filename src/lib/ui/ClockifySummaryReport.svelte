<script lang="ts">
	import type { ReportQuery } from '../reports/ReportQuery';
	import type { LocalReport } from '../reports/localReport';
	import { millisecondsToTimeString } from '../util/millisecondsToTimeString';
	import { earnings } from '../util/formatCurrency';
	import ReportBlockHeader from './components/ReportBlockHeader.svelte';
	import ProjectSummaryList from './components/lists/ProjectSummaryList.svelte';

	export let report: LocalReport;
	export let query: ReportQuery;
	const totalTime = report.totals.time;
	const totalTimeString = millisecondsToTimeString(totalTime);
	const totalEarningsString = report.paid ? earnings(report.totals) : '';
	const sortedProjects = [...report.groups].sort((a, b) => b.time - a.time);
</script>

<div class="clockify-report-view">
	<ReportBlockHeader title={query.title} totalTracked={totalTimeString} totalEarned={totalEarningsString} />

	<div class="report-body">
		<ProjectSummaryList projects={sortedProjects} {totalTime} paid={report.paid} groupBy={query.groupBy} />
		{#if report.paid && query.groupBy === 'tag' && totalTime}
			<small>Multi-tag entries show full time per tag and split earnings equally.</small>
		{/if}
	</div>
</div>

<style>
	.report-body {
		margin-top: 1.5rem;
	}
</style>
