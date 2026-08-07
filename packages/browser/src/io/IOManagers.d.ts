export declare class DownloadManager {
    private activeDownloads;
    startDownload(url: string, destination: string): Promise<string>;
}
export declare class UploadManager {
    validateAndUpload(filePath: string, allowedMimeTypes: string[]): Promise<boolean>;
}
