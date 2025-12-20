<script lang="ts">
    export let title: string;
    export let totalTracked: string;
    export let totalEarned: string = '';
</script>

<div class="report-header">
    <div class="title">{title}</div>
    <div class="totals">
        {#if totalEarned}
            <span class="total-earned">{totalEarned}</span>
        {/if}
        <span class="total-tracked">{totalTracked}</span>
    </div>
</div>

<style>
    .report-header {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        border-bottom: 1px solid var(--background-modifier-border);
        padding-bottom: 0.5rem;
        /* Add flex-wrap for responsiveness on small screens */
        flex-wrap: wrap;
        row-gap: 0.5rem; /* Add row gap for when it wraps */
    }
    .title {
        font-size: var(--font-ui-large);
        font-weight: 600;
        /* Allow title to shrink if needed */
        flex-shrink: 1;
        margin-right: 1rem;
    }
    .totals {
        display: flex;
        /* This is the key change: increased the gap for more space */
        gap: 2.5rem;
        align-items: baseline;
        /* Prevent totals from shrinking */
        flex-shrink: 0;
    }
    .total-tracked, .total-earned {
        font-size: var(--font-ui-large);
        font-family: var(--font-monospace);
    }
    .total-tracked {
        color: var(--text-accent);
    }
    .total-earned {
        color: var(--text-success);
        font-weight: 600;
    }
</style>
