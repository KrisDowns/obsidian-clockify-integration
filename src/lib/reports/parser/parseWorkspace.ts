import type { Parser } from './Parser';
import { Keyword } from './types';

export function parseWorkspace(p: Parser) {
    console.log('Checking for WORKSPACE keyword...');
    if (p.peek('KEYWORD', Keyword.WORKSPACE)) {
        console.log('Found WORKSPACE keyword. Consuming it.');
        p.consume('KEYWORD', Keyword.WORKSPACE);

        if (p.peek('WORD', 'work')) {
            const token = p.consume('WORD');
            console.log('Found "work" token. Setting workspace to:', token.value);
            p.query.workspace = token.value;
        } else if (p.peek('WORD', 'learning')) {
            const token = p.consume('WORD');
            console.log('Found "learning" token. Setting workspace to:', token.value);
            p.query.workspace = token.value;
        } else {
            console.error('Did not find "work" or "learning" after WORKSPACE.');
            throw p.error('Expected "work" or "learning" after WORKSPACE');
        }
    } else {
        console.log('No WORKSPACE keyword found. Using default.');
    }
}
