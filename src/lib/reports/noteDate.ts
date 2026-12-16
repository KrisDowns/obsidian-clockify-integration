// Resolve only an explicit date placeholder, never dates in parent folders.
export function resolveNoteDate(source: string, path: string): string {
    if (!/\bNOTE_DATE\b/i.test(source)) return source;
    const dates = path.split('/').pop()?.match(/(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/g);
    const date = dates?.[0];
    if (dates?.length !== 1 || !date || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date) {
        throw new Error('NOTE_DATE requires one valid YYYY-MM-DD date in the note filename.');
    }
    return source.replace(/\bNOTE_DATE\b/gi, date);
}
