import type { Uri } from 'vscode';
import { window } from 'vscode';

/**
 * Find the documents the user can see: every tab, including background and preview tabs, the modified side of a
 * diff, and the visible editors.
 */
export function findVisibleUris(): Uri[] {
    const tabUris = window.tabGroups.all
        .flatMap((group) => group.tabs)
        .map((tab) => tabInputUri(tab.input))
        .filter((uri) => uri !== undefined);
    return [...tabUris, ...window.visibleTextEditors.map((editor) => editor.document.uri)];
}

function tabInputUri(input: unknown): Uri | undefined {
    if (!input || typeof input !== 'object') return undefined;
    if ('uri' in input) return input.uri as Uri;
    if ('modified' in input) return input.modified as Uri;
    return undefined;
}
