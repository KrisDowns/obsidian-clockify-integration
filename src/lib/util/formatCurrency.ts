// This utility function formats a currency amount from the smallest unit
// (e.g., cents) into a standard currency string.

export function formatCurrency(amountInCents: number, currency: string): string {
    if (amountInCents === null || amountInCents === undefined || isNaN(amountInCents)) {
        return '';
    }

    const amount = amountInCents / 100;

    // Use the Intl.NumberFormat for robust, locale-aware currency formatting.
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currency || 'USD', // Default to USD if currency is not specified
    }).format(amount);
}
