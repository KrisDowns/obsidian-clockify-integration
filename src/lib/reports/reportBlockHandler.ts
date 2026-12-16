import { resolveNoteDate } from './noteDate';
import { MarkdownPostProcessorContext } from 'obsidian';
import { parse } from './parser/Parse';
import { ReportQuery } from './ReportQuery';
import ClockifyReportBlock from '../ui/ClockifyReportBlock.svelte';
import type ClockifyReportsPlugin from '../../main';

export const reportBlockHandler =
(plugin: ClockifyReportsPlugin) =>
(source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {

    try {
        const rawQuery = parse(resolveNoteDate(source, ctx.sourcePath));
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
    }
};
