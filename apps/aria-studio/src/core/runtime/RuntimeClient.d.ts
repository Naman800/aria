export declare class RuntimeClient {
    private baseUrl;
    constructor(baseUrl?: string);
    get<T>(path: string): Promise<T>;
    post<T>(path: string, payload: any): Promise<T>;
}
export declare const runtimeClient: RuntimeClient;
