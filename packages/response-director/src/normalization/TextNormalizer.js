export class TextNormalizer {
    /**
     * Cleans raw AI response text: trims whitespace and strips markdown speech wrappers.
     */
    normalize(text) {
        let clean = text.trim();
        // Remove surrounding dialogue speech bubbles / quotes
        if ((clean.startsWith('"') && clean.endsWith('"')) ||
            (clean.startsWith('“') && clean.endsWith('”')) ||
            (clean.startsWith("'") && clean.endsWith("'"))) {
            clean = clean.slice(1, -1).trim();
        }
        // Replace multiple spaces or tab indents with a single space
        clean = clean.replace(/\s+/g, ' ');
        return clean;
    }
}
export const textNormalizer = new TextNormalizer();
