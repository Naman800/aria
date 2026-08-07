export class RuntimeClient {
    baseUrl;
    constructor(baseUrl = 'http://localhost:4000') {
        this.baseUrl = baseUrl;
    }
    async get(path) {
        const res = await fetch(`${this.baseUrl}${path}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('aria_token') || ''}`,
                'Content-Type': 'application/json'
            }
        });
        if (!res.ok) {
            throw new Error(`REST Error ${res.status}: ${res.statusText}`);
        }
        return res.json();
    }
    async post(path, payload) {
        const res = await fetch(`${this.baseUrl}${path}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('aria_token') || ''}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            throw new Error(`REST Error ${res.status}: ${res.statusText}`);
        }
        return res.json();
    }
}
export const runtimeClient = new RuntimeClient();
