// This file defines the shared data structures for our parsing engine.

// The different types of tokens our tokenizer can produce.
export type TokenType =
| 'KEYWORD'
| 'QUOTED_STRING'
| 'ISO_DATE'
| 'NUMBER'
| 'WORD'
| 'OPERATOR'
| 'UNKNOWN';

// Represents a single token from the query string.
export interface Token {
    type: TokenType;
    value: string;
}

// An enumeration of all valid keywords in our query language.
// This makes validation much cleaner and prevents typos.
export enum Keyword {
    // Report Types
    SUMMARY = 'SUMMARY',
    LIST = 'LIST',

    // Date Ranges
    TODAY = 'TODAY',
    YESTERDAY = 'YESTERDAY',
    THIS = 'THIS',
    PAST = 'PAST',
    FROM = 'FROM',
    TO = 'TO',

    // Time Units
    DAY = 'DAY',
    DAYS = 'DAYS',
    WEEK = 'WEEK',
    WEEKS = 'WEEKS',
    MONTH = 'MONTH',
    MONTHS = 'MONTHS',
    YEAR = 'YEAR',
    YEARS = 'YEARS',

    // Grouping & Sorting
    GROUP = 'GROUP',
    BY = 'BY',
    SORT = 'SORT',
    ASC = 'ASC',
    DESC = 'DESC',

    // Filtering
    SELECT = 'SELECT',
    EXCLUDE = 'EXCLUDE',
    PROJECTS = 'PROJECTS',
    CLIENTS = 'CLIENTS',
    TAGS = 'TAGS',

    // Customization
    TITLE = 'TITLE',
    WORKSPACE = 'WORKSPACE',
}
