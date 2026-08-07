export declare class TextNormalizer {
    /**
     * Cleans raw AI response text: trims whitespace and strips markdown speech wrappers.
     */
    normalize(text: string): string;
}
export declare const textNormalizer: TextNormalizer;
