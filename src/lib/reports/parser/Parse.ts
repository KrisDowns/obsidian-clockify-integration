import { Parser } from './Parser';

export function parse(source: string) {
    const p = new Parser(source);
    return p.parse();
}
