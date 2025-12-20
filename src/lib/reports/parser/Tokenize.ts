import { Keyword, type Token, type TokenType } from './types';

// This regex is inspired by the original plugin. It's very good at
// splitting the query string while correctly handling quoted text.
const tokenizerRegex = /(?:[^\s"']+|"[^"]*"|'[^']*')+/g;

// A map to quickly check if a string is a valid keyword.
const keywordSet = new Set<string>(Object.values(Keyword));

export function tokenize(source: string): Token[] {
    const matches = source.match(tokenizerRegex) || [];
    const tokens: Token[] = [];

    for (const match of matches) {
        let type: TokenType = 'UNKNOWN';
        let value = match;

        // 1. Check for Quoted Strings
        if (value.startsWith('"') && value.endsWith('"')) {
            type = 'QUOTED_STRING';
            // Remove the quotes from the value
            value = value.substring(1, value.length - 1);
        }
        // 2. Check for ISO Dates
        else if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            type = 'ISO_DATE';
        }
        // 3. Check for Numbers
        else if (/^-?\d+(\.\d+)?$/.test(value)) {
            type = 'NUMBER';
        }
        // 4. Check for Keywords (case-insensitive)
        else if (keywordSet.has(value.toUpperCase())) {
            type = 'KEYWORD';
            value = value.toUpperCase(); // Normalize keywords to uppercase
        }
        // 5. If none of the above, it's a general WORD
        else {
            type = 'WORD';
        }

        tokens.push({ type, value });
    }

    return tokens;
}
