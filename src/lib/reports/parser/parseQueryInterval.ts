import { moment } from 'obsidian';
import type { Parser } from './Parser';
import { Keyword, type Token } from './types';

export function parseQueryInterval(p: Parser) {
    if (p.peek('KEYWORD', Keyword.PAST)) {
        p.consume('KEYWORD', Keyword.PAST);
        const amount = parseInt(p.consume('NUMBER').value, 10);

        let unitToken: Token;
        if (p.peek('WORD')) {
            unitToken = p.consume('WORD');
        } else if (p.peek('KEYWORD')) {
            unitToken = p.consume('KEYWORD');
        } else {
            throw p.error('Expected a time unit (e.g., days, weeks) after the number');
        }
        const unit = unitToken.value.toLowerCase();

        p.query.interval = {
            start: moment().subtract(amount, unit as any).startOf('day'),
            end: moment().endOf('day'),
        };
    } else if (p.peek('KEYWORD', Keyword.THIS)) {
        p.consume('KEYWORD', Keyword.THIS);

        let unitToken: Token;
        if (p.peek('WORD')) {
            unitToken = p.consume('WORD');
        } else if (p.peek('KEYWORD')) {
            unitToken = p.consume('KEYWORD');
        } else {
            throw p.error('Expected a time unit (e.g., day, week) after THIS');
        }
        const unit = unitToken.value.toLowerCase();

        p.query.interval = {
            start: moment().startOf(unit as any),
            end: moment().endOf(unit as any),
        };
    } else if (p.peek('KEYWORD', Keyword.FROM)) {
        // This is the new logic for "FROM [date] TO [date]"
        p.consume('KEYWORD', Keyword.FROM);
        const startDateToken = p.consume('ISO_DATE');
        p.consume('KEYWORD', Keyword.TO);
        const endDateToken = p.consume('ISO_DATE');

        const startDate = moment(startDateToken.value, 'YYYY-MM-DD');
        const endDate = moment(endDateToken.value, 'YYYY-MM-DD');

        if (!startDate.isValid() || !endDate.isValid()) {
            throw p.error('Invalid date format in FROM...TO clause. Use YYYY-MM-DD.');
        }

        p.query.interval = {
            start: startDate.startOf('day'),
            end: endDate.endOf('day'),
        };

    } else if (p.peek('ISO_DATE')) {
        const dateToken = p.consume('ISO_DATE');
        const date = moment(dateToken.value, 'YYYY-MM-DD');
        if (date.isValid()) {
            p.query.interval = {
                start: date.clone().startOf('day'),
                end: date.endOf('day'),
            };
        } else {
            throw p.error(`Invalid date format: ${dateToken.value}`);
        }
    }
}
