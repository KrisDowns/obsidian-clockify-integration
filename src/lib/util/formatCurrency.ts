import { roundedCents, type Totals } from '../reports/localReport';

const usd = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' });

export function earnings(total: Totals): string {
    if (!total.time) return '';
    if (total.amount === null) return 'Unrated';
    return usd.format(roundedCents(total.amount) / 100) + (total.unrated ? ' (rated only)' : '');
}
