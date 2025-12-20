import { requestUrl, type RequestUrlParam } from 'obsidian';
import { CLOCKIFY_API_URL } from '../../constants';

// The reports API has a different subdomain.
const CLOCKIFY_REPORTS_API_URL = 'https://reports.api.clockify.me/v1';

export class ApiManager {
    constructor(private apiKey: string) {}

    private getHeaders() {
        if (!this.apiKey) {
            throw new Error('Clockify API Key is not set.');
        }
        return {
            'Content-Type': 'application/json',
            'X-Api-Key': this.apiKey,
        };
    }

    public async get<T>(endpoint: string): Promise<T> {
        const options: RequestUrlParam = {
            url: `${CLOCKIFY_API_URL}${endpoint}`,
            method: 'GET',
            headers: this.getHeaders(),
        };
        const response = await requestUrl(options);
        return response.json;
    }

    public async post<T>(endpoint: string, body: any): Promise<T> {
        const options: RequestUrlParam = {
            url: `${CLOCKIFY_API_URL}${endpoint}`,
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(body),
        };
        const response = await requestUrl(options);
        return response.json;
    }

    // This is the new method for the reports API.
    public async postToReportsApi<T>(endpoint: string, body: any): Promise<T> {
        const options: RequestUrlParam = {
            url: `${CLOCKIFY_REPORTS_API_URL}${endpoint}`,
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(body),
        };
        const response = await requestUrl(options);
        return response.json;
    }
}
