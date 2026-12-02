import { URI as Uri } from 'vscode-uri';

import { schemasWithSpecialHandling } from './config/docUriHelper.mjs';

/**
 * The documents the user can see, as the client last reported them.
 */
export class VisibleDocuments {
    #uris: Set<string> = new Set();
    /** Notebook cells have URIs of their own, so a cell is matched to its notebook by path. */
    #paths: Set<string> = new Set();

    isVisible(uri: string): boolean {
        if (this.#uris.has(uri)) return true;
        if (!uri.startsWith(schemasWithSpecialHandling.vscodeNoteBookCell + ':')) return false;
        return this.#paths.has(Uri.parse(uri).path);
    }

    /**
     * @param uris - all the visible documents. They replace the previous list.
     */
    update(uris: string[]): void {
        this.#uris = new Set(uris);
        this.#paths = new Set(uris.map((uri) => Uri.parse(uri).path));
    }
}
