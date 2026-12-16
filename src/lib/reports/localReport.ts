type Named = { id: string; name: string };
type Project = Named & { color?: string; clientId?: string; clientName?: string; client?: Named };
export interface TimeEntry {
    id: string;
    description?: string;
    workspaceId?: string;
    project?: Project | null;
    tags?: Named[] | null;
    timeInterval?: { start?: string; end?: string | null; duration?: string | null };
}

export function hourlyCents(name?: string): number | null {
    const matches = [...(name ?? '').matchAll(/\$(\d+)(?:\.(\d{1,2}))?\s*\/\s*hr\b/gi)];
    if (matches.length !== 1) return null;
    const [, dollars, fraction = ''] = matches[0];
    const cents = Number(dollars + fraction.padEnd(2, '0'));
    return Number.isSafeInteger(cents) ? cents : null;
}

// Period end is exclusive. Missing end timestamps include running timers.
export function durationMs(entry: TimeEntry, from: number, until: number) {
    const interval = entry.timeInterval;
    if (!interval?.start || !interval.end) return 0;
    const start = Math.max(from, Date.parse(interval.start));
    const end = Math.min(until, Date.parse(interval.end));
    return end > start ? end - start : 0;
}

// Keep cents multiplied by milliseconds until the display boundary.
export function roundedCents(amount: number) {
    return Math.round(amount / 3_600_000);
}

export interface Totals {
    time: number;
    amount: number | null;
    unrated: boolean;
}
interface Group extends Totals {
    id: string;
    name: string;
    client?: string;
    color?: string;
    entries: (TimeEntry & Totals)[];
}

function add(total: Totals, time: number, amount: number | null) {
    total.time += time;
    if (amount === null) total.unrated = true;
    else total.amount = (total.amount ?? 0) + amount;
}

export function localReport(entries: TimeEntry[], options: {
    workspace: 'work' | 'learning';
    workspaceId: string;
    workWorkspace: string;
    from: number;
    until: number;
    groupBy: 'project' | 'client' | 'tag';
}) {
    const { workspace, workspaceId, workWorkspace, from, until, groupBy } = options;
    const paid = workspace === 'work' && !!workWorkspace && workspaceId === workWorkspace;
    const totals: Totals = { time: 0, amount: null, unrated: false };
    const groups = new Map<string, Group>();
    const seen = new Set<string>();
    for (const entry of entries) {
        if (!entry?.id || seen.has(entry.id) || (entry.workspaceId && entry.workspaceId !== workspaceId)) continue;
        const time = durationMs(entry, from, until);
        if (!time) continue;
        seen.add(entry.id);
        const project = entry.project;
        const rate = paid ? hourlyCents(project?.name) : null;
        const amount = rate === null ? null : rate * time;
        add(totals, time, amount);

        const tags = [...new Map((entry.tags ?? []).filter(t => t?.id).map(t => [t.id, t])).values()];
        const client = project?.client?.name || project?.clientName;
        let labels: (Named & { client?: string; color?: string })[];
        if (groupBy === 'tag') {
            labels = tags.length ? tags : [{ id: '', name: 'No Tag' }];
        } else if (groupBy === 'client') {
            labels = [{ id: project?.clientId || project?.client?.id || client || '', name: client || 'No Client' }];
        } else {
            labels = [{ id: project?.id || '', name: project?.name || 'No Project', client, color: project?.color }];
        }
        for (const label of labels) {
            let group = groups.get(label.id);
            if (!group) {
                group = { ...label, time: 0, amount: null, unrated: false, entries: [] };
                groups.set(label.id, group);
            }
            // Tags retain full tracked time, but share the entry's earnings.
            add(group, time, amount === null ? null : amount / labels.length);
            if (groupBy === 'project') group.entries.push({ ...entry, tags, time, amount, unrated: amount === null });
        }
    }
    return { paid, totals, groups: [...groups.values()] };
}

export type LocalReport = ReturnType<typeof localReport>;

// The daily work footer uses entry descriptions as project names across rates.
export function dailyProjects(groups: LocalReport['groups'], workspace: 'work' | 'learning' = 'work') {
    const times = new Map<string, number>();
    for (const group of groups) {
        for (const entry of group.entries) {
            const fallback = workspace === 'learning' ? entry.project?.name?.trim() : undefined;
            const name = entry.description?.trim() || fallback || '(no description)';
            times.set(name, (times.get(name) ?? 0) + entry.time);
        }
    }
    return Array.from(times, ([name, time]) => ({ name, time }))
        .sort((a, b) => b.time - a.time);
}
