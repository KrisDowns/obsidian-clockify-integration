import { localReport, type TimeEntry } from "../reports/localReport";
import type { ClockifyWorkspace } from '../model/ClockifyWorkspace';
import type { ReportQuery } from '../reports/ReportQuery';
import { ApiManager } from './ApiManager';

export class ClockifyService {
    private apiManager: ApiManager;
    private userId = "";

    constructor(apiKey: string) {
        this.apiManager = new ApiManager(apiKey);
    }

    private async init() {
        if (!this.userId) {
            const user = await this.apiManager.get<any>('/user');
            this.userId = user.id;
        }
    }

    async getWorkspaces(): Promise<ClockifyWorkspace[]> {
        try {
            return await this.apiManager.get<ClockifyWorkspace[]>('/workspaces');
        } catch (error) {
            return [];
        }
    }

    async getReport(query: ReportQuery, workspaceId: string, workWorkspace: string) {
        await this.init();
        const { start, end } = query.interval;
        const base = `/workspaces/${workspaceId}/user/${this.userId}/time-entries`;
        const range = `start=${start.toISOString()}&end=${end.toISOString()}`;
        const entries: TimeEntry[] = [];
        const pageSize = 200;
        for (let page = 1; ; page++) {
            const batch = await this.apiManager.get<TimeEntry[]>(
                `${base}?${range}&page=${page}&page-size=${pageSize}&hydrated=true`
            );
            entries.push(...batch);
            if (batch.length < pageSize) break;
        }
        // Some hydrated responses include only the client ID.
        if (query.queryType === 'summary' && query.groupBy !== 'tag') {
            const missing = entries.map(e => e.project).filter(p => p?.clientId && !p.clientName && !p.client?.name);
            if (missing.length) {
                const clients = new Map<string, string>();
                for (let page = 1; ; page++) {
                    const batch = await this.apiManager.get<{ id: string; name: string }[]>(
                        `/workspaces/${workspaceId}/clients?page=${page}&page-size=${pageSize}`
                    );
                    for (const client of batch) clients.set(client.id, client.name);
                    if (batch.length < pageSize) break;
                }
                for (const project of missing) {
                    if (project?.clientId) project.clientName = clients.get(project.clientId) || 'Unknown Client';
                }
            }
        }
        return localReport(entries, {
            workspace: query.workspace, workspaceId, workWorkspace,
            from: start.valueOf(), until: end.valueOf() + 1,
            groupBy: query.queryType === 'list' ? 'project' : query.groupBy,
        });
    }
}
