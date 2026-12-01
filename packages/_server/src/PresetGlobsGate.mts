/**
 * Decides which documents skip all work because the `ignorePathPresets` globs match them.
 * A document the user can see is never skipped, so its settings decide whether it is checked.
 */
export class PresetGlobsGate {
    #visibleUris: Set<string> = new Set();

    constructor(private readonly isMatchedByPresetGlobs: (uri: string) => Promise<boolean>) {}

    async isSkipped(uri: string): Promise<boolean> {
        return !this.#visibleUris.has(uri) && (await this.isMatchedByPresetGlobs(uri));
    }

    /**
     * Replace the list of visible documents.
     * @returns the URIs that were skipped before and no longer are.
     */
    async setVisibleUris(uris: string[]): Promise<string[]> {
        const previous = this.#visibleUris;
        this.#visibleUris = new Set(uris);
        const added = [...this.#visibleUris].filter((uri) => !previous.has(uri));
        // A failed check counts as a match: queueing a visible document only makes the pipeline check it again.
        const isMatched = await Promise.all(added.map((uri) => this.isMatchedByPresetGlobs(uri).catch(() => true)));
        return added.filter((_, i) => isMatched[i]);
    }
}
