// This utility function parses an ISO 8601 duration string (e.g., "PT2M20S")
// and converts it into a total number of milliseconds.

export function parseISODuration(isoDuration: string | null | undefined): number {
    if (!isoDuration) {
        return 0;
    }

    // This regex captures the numbers for hours (H), minutes (M), and seconds (S).
    const regex = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(\.\d+)?)S)?/;
    const matches = isoDuration.match(regex);

    if (!matches) {
        return 0;
    }

    const hours = parseInt(matches[1] || '0', 10);
    const minutes = parseInt(matches[2] || '0', 10);
    const seconds = parseFloat(matches[3] || '0');

    // Convert everything to milliseconds
    return (hours * 3600 + minutes * 60 + seconds) * 1000;
}
