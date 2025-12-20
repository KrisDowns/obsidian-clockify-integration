import type { Moment } from 'moment';

export class ReportQuery {
    public queryType: 'summary' | 'list';
    public interval: { start: Moment; end: Moment };
    public workspace: 'work' | 'learning';
    public groupBy: 'project' | 'client' | 'tag'; // <-- Add the new property

    constructor(query: any) {
        this.queryType = query.queryType;
        this.interval = query.interval;
        this.workspace = query.workspace;
        this.groupBy = query.groupBy; // <-- Store the value from the parser
    }

    public get title(): string {
        if (this.interval) {
            if (this.interval.start.isSame(this.interval.end, 'day')) {
                return this.interval.start.format('MMMM D, YYYY');
            }
            return `${this.interval.start.format('MMM D')} - ${this.interval.end.format('MMM D, YYYY')}`;
        }
        return 'Report';
    }
}
