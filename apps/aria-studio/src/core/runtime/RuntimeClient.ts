export class RuntimeClient {
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:4000') {
    this.baseUrl = baseUrl;
  }

  public async get<T>(path: string): Promise<T> {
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

  public async post<T>(path: string, payload: any): Promise<T> {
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
