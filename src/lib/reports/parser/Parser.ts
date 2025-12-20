import { Keyword, type Token, type TokenType } from './types';
import { tokenize } from './Tokenize';
import { parseQueryInterval } from './parseQueryInterval';
import { parseQueryType } from './parseQueryType';
import { parseWorkspace } from './parseWorkspace';
import { parseGroupBy } from './parseGroupBy';

export class Parser {
    public tokens: Token[];
    public query: any = {};
    private pos = 0;

    constructor(source: string) {
        this.tokens = tokenize(source);
        this.query = {
            queryType: 'summary',
            interval: null,
            workspace: 'work',
            groupBy: 'project',
        };
    }

    parse() {
        // --- THIS IS THE FIX ---
        // We now proactively find and parse the WORKSPACE keyword first,
        // and remove it from the token stream so it doesn't interfere
        // with the other parsers.
        this.findAndParseWorkspace();
        // --- END FIX ---

        // Now, the rest of the parsers can run in a simple, linear order.
        parseQueryType(this);
        parseQueryInterval(this);
        parseGroupBy(this);
        return this.query;
    }

    // This is a new helper method to find and handle the WORKSPACE keyword.
    private findAndParseWorkspace() {
        const workspaceTokenIndex = this.tokens.findIndex(
            (t) => t.type === 'KEYWORD' && t.value === Keyword.WORKSPACE
        );

        if (workspaceTokenIndex !== -1) {
            const keyword = this.tokens[workspaceTokenIndex];
            const value = this.tokens[workspaceTokenIndex + 1];

            if (value && value.type === 'WORD' && (value.value === 'work' || value.value === 'learning')) {
                this.query.workspace = value.value;
                // Remove the two tokens (e.g., "WORKSPACE", "learning") from the stream.
                this.tokens.splice(workspaceTokenIndex, 2);
            }
        }
    }

    public eof(): boolean {
        return this.pos >= this.tokens.length;
    }

    public peek(type: TokenType, value?: string): Token | null {
        if (this.eof()) return null;
        const t = this.tokens[this.pos];
        if (t.type !== type) return null;
        if (value && t.value.toUpperCase() !== value.toUpperCase()) return null;
        return t;
    }

    public consume(type?: TokenType, value?: string): Token {
        if (this.eof()) throw this.error(`Unexpected end of input`);
        const t = this.tokens[this.pos];
        if (type && t.type !== type) throw this.error(`Expected token type "${type}" but got "${t.type}"`);
        if (value && t.value.toUpperCase() !== value.toUpperCase()) throw this.error(`Expected "${value}" but got "${t.value}"`);
        this.pos++;
        return t;
    }

    public error(message: string): Error {
        const e: any = new Error(message);
        e.name = 'ParsingError';
        return e;
    }
}
