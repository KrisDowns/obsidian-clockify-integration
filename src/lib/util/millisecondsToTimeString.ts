// A utility function to format milliseconds into a human-readable time string.
export function millisecondsToTimeString(ms: number): string {
    // This safeguard prevents "NaN" from ever being displayed.
    if (ms === null || ms === undefined || isNaN(ms) || ms < 0) {
        return '0:00:00';
    }

    const seconds = Math.floor((ms / 1000) % 60)
    .toString()
    .padStart(2, '0');
    const minutes = Math.floor((ms / (1000 * 60)) % 60)
    .toString()
    .padStart(2, '0');
    const hours = Math.floor(ms / (1000 * 60 * 60));
    return `${hours}:${minutes}:${seconds}`;
}
