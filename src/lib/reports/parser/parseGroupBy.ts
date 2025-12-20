import type { Parser } from './Parser';
import { Keyword } from './types';

export function parseGroupBy(p: Parser) {
    if (p.peek('KEYWORD', Keyword.GROUP)) {
        p.consume('KEYWORD', Keyword.GROUP);
        p.consume('KEYWORD', Keyword.BY);

        if (p.peek('KEYWORD', Keyword.PROJECTS) || p.peek('KEYWORD', 'PROJECT')) {
            p.consume(); // Consume whichever one it is
            p.query.groupBy = 'project';
        } else if (p.peek('KEYWORD', Keyword.CLIENTS) || p.peek('KEYWORD', 'CLIENT')) {
            p.consume();
            p.query.groupBy = 'client';
        } else if (p.peek('KEYWORD', Keyword.TAGS) || p.peek('KEYWORD', 'TAG')) {
            p.consume();
            p.query.groupBy = 'tag';
        } else {
            throw p.error('Expected PROJECTS, CLIENTS, or TAGS after GROUP BY');
        }
    }
}

