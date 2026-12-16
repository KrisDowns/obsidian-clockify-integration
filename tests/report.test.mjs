import test from 'node:test';
import assert from 'node:assert/strict';
import { hourlyCents, durationMs, localReport, roundedCents } from '../src/lib/reports/localReport.ts';

const options = { workspace: 'work', workspaceId: 'w', workWorkspace: 'w',
    from: 0, until: 86400000, groupBy: 'project' };
const date = ms => new Date(ms).toISOString();
function entry(id, name, seconds) {
    return { id, project: { id: name, name, clientId: 'c', clientName: 'Client' },
        timeInterval: { start: date(0), end: date(seconds * 1000) } };
}
const a = entry('a', '$28/hr', 7 * 3600 + 32 * 60);
const b = entry('b', '$25/hr', 1800);

test('extracts one USD rate in cents', () => {
    for (const [name, cents] of [['$28.00/hr',2800],['$28/hr',2800],['Task ($28.50/hr)',2850],['$0/hr',0]])
        assert.equal(hourlyCents(name), cents);
    for (const name of [undefined,'Learning','$28.999/hr','$28/hrr','$20/hr $30/hr'])
        assert.equal(hourlyCents(name), null);
});

test('elapsed time includes seconds and clips to the selected period', () => {
    assert.equal(durationMs(a, 0, Infinity), 27120000);
    assert.equal(durationMs(b, 1000, 22500), 21500);
    assert.equal(roundedCents(localReport([entry('s','$36/hr',1)], options).totals.amount), 1);
});

test('combines multiple rates by client with consistent period totals', () => {
    const report = localReport([a,b], options);
    assert.deepEqual(report.groups.map(g => roundedCents(g.amount)), [21093,1250]);
    const clients = localReport([a,b], {...options, groupBy:'client'});
    assert.equal(clients.groups.length, 1);
    assert.equal(roundedCents(clients.groups[0].amount), 22343);
    assert.deepEqual(clients.totals, report.totals);
});

test('rounds half cents up only after summing', () => {
    const rows = ['1','2'].map(id => entry(id,'$18/hr',1));
    assert.equal(roundedCents(localReport(rows, options).totals.amount), 1);
    assert.equal(roundedCents(localReport(rows.slice(0,1), options).totals.amount), 1);
});

test('unknown projects retain time, archived names remain usable', () => {
    const rows = [{...a,project:null},entry('x','Learning',60)];
    const report = localReport(rows, options);
    assert.deepEqual(report.totals, {time:27180000, amount:null, unrated:true});
    const mixed = localReport([...rows,{...b,project:{...b.project,archived:true}}],options);
    assert.equal(roundedCents(mixed.totals.amount),1250);
    assert.equal(mixed.totals.unrated,true);
});

test('learning and unconfigured or mismatched workspaces never earn', () => {
    for (const change of [{workspace:'learning'}, {workWorkspace:''}, {workspaceId:'other'}]) {
        const report = localReport([a,entry('l','Learning',60)], {...options,...change});
        assert.equal(report.paid,false);
        assert.equal(report.totals.amount,null);
    }
});

test('ignores running, malformed, reversed and foreign entries', () => {
    const rows = [null,'invalid',date(-1)].map((end,i) => ({id:String(i), timeInterval:{start:date(0),end}}));
    rows.push({id:'missing'}, {...a,workspaceId:'other'});
    assert.equal(localReport(rows,options).totals.time,0);
});

test('distinct tags share earnings, duplicate entries count once', () => {
    const tags = ['1','2','1'].map(id => ({id,name:id}));
    const report = localReport([{...b,tags},b,a], {...options,groupBy:'tag'});
    assert.deepEqual(report.groups.map(g => roundedCents(g.amount)),[625,625,21093]);
    assert.deepEqual(report.totals,localReport([a,b],options).totals);
});

import { resolveNoteDate } from '../src/lib/reports/noteDate.ts';

test('daily template uses only the filename and keeps fixed dates unchanged', () => {
    const source = 'LIST FROM NOTE_DATE TO NOTE_DATE\nGROUP BY PROJECTS\nSORT DESC\nWORKSPACE work';
    const fixed = 'LIST FROM 2026-12-16 TO 2026-12-16\nGROUP BY PROJECTS\nSORT DESC\nWORKSPACE work';
    assert.equal(resolveNoteDate(source,'2025-01-01/Wednesday 2026-12-16.md'),fixed);
    assert.equal(resolveNoteDate(fixed,'Other.md'),fixed);
    for (const path of ['Daily.md','2026-02-29.md','2026-01-01 2026-01-02.md'])
        assert.throws(() => resolveNoteDate(source,path));
});

test('76 seconds at $20 per hour earns 42 cents', () => {
    const report = localReport([entry('s','$20.00/hr',76)],options);
    assert.equal(roundedCents(report.totals.amount),42);
    assert.equal(report.totals.time,76000);
});

import { dailyProjects } from '../src/lib/reports/localReport.ts';

test('daily project names come from descriptions and combine across pay rates', () => {
    const report = localReport([{...a,description:'Example'}, {...b,description:' Example '},
        entry('x','$25/hr',60)],options);
    assert.deepEqual(dailyProjects(report.groups), [
        {name:'Example',time:28920000}, {name:'(no description)',time:60000}
    ]);
    assert.equal(report.groups[0].client,'Client');
});

test('learning combines repeated topics, falls back to project names and hides pay', () => {
    const report = localReport([{...a,description:'Reading'}, {...b,description:'Reading'},
        entry('x','History',60)],{...options,workspace:'learning'});
    assert.equal(report.paid,false);
    assert.equal(report.totals.amount,null);
    assert.deepEqual(dailyProjects(report.groups,'learning'), [
        {name:'Reading',time:28920000}, {name:'History',time:60000}
    ]);
});
