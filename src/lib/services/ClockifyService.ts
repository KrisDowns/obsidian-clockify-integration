import type { ClockifyWorkspace } from '../model/ClockifyWorkspace';
import type { ReportQuery } from '../reports/ReportQuery';
import { ApiManager } from './ApiManager';

// --- Updated Data Models ---
export interface Project {
    id: string;
    name: string;
    color: string;
    clientId: string;
    billable: boolean;
    hourlyRate: {
        amount: number;
        currency: string;
    } | null;
}
export interface Client { id: string; name: string; }
export interface Tag { id: string; name: string; }
export interface SummaryReport { total_grand: number; data: any[]; }
export interface TimeEntry {
    id: string;
    description: string;
    billable: boolean;
    timeInterval: {
        start: string;
        end: string;
        duration: string;
    };
    project: Project | null;
    tags: Tag[];
}

export class ClockifyService {
    private apiManager: ApiManager;
    private userId: string;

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
            console.error('Clockify API Error fetching workspaces:', error);
            return [];
        }
    }

    async getProjects(workspaceId: string): Promise<Project[]> {
        return this.apiManager.get<Project[]>(`/workspaces/${workspaceId}/projects?page-size=5000`);
    }

    async getClients(workspaceId: string): Promise<Client[]> {
        return this.apiManager.get<Client[]>(`/workspaces/${workspaceId}/clients`);
    }

    async getTags(workspaceId: string): Promise<Tag[]> {
        return this.apiManager.get<Tag[]>(`/workspaces/${workspaceId}/tags`);
    }

    async getSummaryReport(query: ReportQuery, workspaceId: string): Promise<SummaryReport> {
        await this.init();
        const [allProjects, allClients, allTags] = await Promise.all([ this.getProjects(workspaceId), this.getClients(workspaceId), this.getTags(workspaceId), ]);
        const requestBody = { dateRangeStart: query.interval.start.toISOString(), dateRangeEnd: query.interval.end.toISOString(), summaryFilter: { groups: [this.mapGroupBy(query.groupBy)], }, exportType: 'JSON', workspaces: [workspaceId], };
        const clockifyReport = await this.apiManager.postToReportsApi<any>( `/workspaces/${workspaceId}/reports/summary`, requestBody );
        return this.transformSummaryReport(clockifyReport, query.groupBy, allProjects, allClients, allTags);
    }

    async getDetailedReport(query: ReportQuery, workspaceId: string): Promise<TimeEntry[]> {
        await this.init();
        const start = query.interval.start.toISOString();
        const end = query.interval.end.toISOString();
        let allEntries: TimeEntry[] = [];
        let page = 1;
        let hasMore = true;
        while (hasMore) {
            const endpoint = `/workspaces/${workspaceId}/user/${this.userId}/time-entries?start=${start}&end=${end}&page=${page}&page-size=200&hydrated=true`;
            const entries = await this.apiManager.get<TimeEntry[]>(endpoint);
            if (entries.length > 0) {
                allEntries = allEntries.concat(entries);
                page++;
            } else {
                hasMore = false;
            }
        }
        return allEntries;
    }

    private mapGroupBy(groupBy: string): 'PROJECT' | 'CLIENT' | 'TAG' {
        switch (groupBy) {
            case 'client': return 'CLIENT';
            case 'tag': return 'TAG';
            default: return 'PROJECT';
        }
    }

    private transformSummaryReport(clockifyReport: any, groupBy: string, allProjects: Project[], allClients: Client[], allTags: Tag[]): SummaryReport {
        const totalMs = (clockifyReport.totals[0]?.totalTime ?? 0) * 1000;
        const data = clockifyReport.groupOne.map((group: any) => {
            let title: any = { project: group.name };
            let color = '#9A9A9A';
        if (groupBy === 'project') {
            const project = allProjects.find(p => p.id === group.id);
            const client = project ? allClients.find(c => c.id === project.clientId) : undefined;
            title = { project: group.name, client: client?.name };
            color = project?.color;
        } else if (groupBy === 'client') {
            const client = allClients.find(c => c.id === group.id);
            title = { project: client?.name, client: null };
        } else if (groupBy === 'tag') {
            const tag = allTags.find(t => t.id === group.id);
            title = { project: tag?.name, client: null };
        }
        return { id: group.id, title: title, time: group.duration * 1000, color: color, };
        });
        return { total_grand: totalMs, data: data, };
    }
}
