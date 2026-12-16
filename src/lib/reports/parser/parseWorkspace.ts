import type { Parser } from './Parser';
import { Keyword } from './types';

export function parseWorkspace(p: Parser) {
    if (p.peek('KEYWORD', Keyword.WORKSPACE)) {
        p.consume('KEYWORD', Keyword.WORKSPACE);

        if (p.peek('WORD', 'work')) {
            const token = p.consume('WORD');
            p.query.workspace = token.value;
        } else if (p.peek('WORD', 'learning')) {
            const token = p.consume('WORD');
            p.query.workspace = token.value;
        } else {
            throw p.error('Expected "work" or "learning" after WORKSPACE');
        }
    }
}
