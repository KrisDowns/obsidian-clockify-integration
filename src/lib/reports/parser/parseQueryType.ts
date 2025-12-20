import type { Parser } from './Parser';

export function parseQueryType(p: Parser) {
    if (p.peek('KEYWORD', 'SUMMARY')) {
        p.consume('KEYWORD', 'SUMMARY');
        p.query.queryType = 'summary';
    } else if (p.peek('KEYWORD', 'LIST')) {
        p.consume('KEYWORD', 'LIST');
        p.query.queryType = 'list';
    }
}
