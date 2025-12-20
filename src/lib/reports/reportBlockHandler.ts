import { MarkdownPostProcessorContext } from 'obsidian';
import { parse } from './parser/Parse';
import { ReportQuery } from './ReportQuery';
import ClockifyReportBlock from '../ui/ClockifyReportBlock.svelte';
import type ClockifyReportsPlugin from '../../main';

export const reportBlockHandler =
(plugin: ClockifyReportsPlugin) =>
(source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
    // This is our "tracer bullet". If this message doesn't appear in the
    // console, we know this function is never being called.
    console.log('Clockify report handler triggered for a code block.');

    try {
        const rawQuery = parse(source);
        const query = new ReportQuery(rawQuery);

        new ClockifyReportBlock({
            target: el,
            props: {
                plugin: plugin,
                query: query,
            },
        });
    } catch (e) {
        const errorEl = el.createEl('div');
        errorEl.createEl('strong', { text: 'Clockify Report Error' });
        errorEl.createEl('p', { text: e.message });
        console.error("Clockify Parsing Error:", e);
    }
};
