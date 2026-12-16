import { requestUrl, type RequestUrlParam } from 'obsidian';
import { CLOCKIFY_API_URL } from '../../constants';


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

}
