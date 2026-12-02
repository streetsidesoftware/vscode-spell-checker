import type { Uri } from 'vscode';
import { TabInputCustom, TabInputNotebook, TabInputNotebookDiff, TabInputText, TabInputTextDiff, window } from 'vscode';

/**
 * Find the documents the user can see: every tab, including background and preview tabs, and every visible editor.
 * A diff counts by its modified side, the one the user edits.
 */
export function findVisibleUris(): Uri[] {
    const tabUris = window.tabGroups.all
        .flatMap((group) => group.tabs)
        .map((tab) => tabInputUri(tab.input))
        .filter((uri) => uri !== undefined);
    return [...tabUris, ...window.visibleTextEditors.map((editor) => editor.document.uri)];
}

function tabInputUri(input: unknown): Uri | undefined {
    if (input instanceof TabInputText || input instanceof TabInputCustom || input instanceof TabInputNotebook) return input.uri;
    if (input instanceof TabInputTextDiff || input instanceof TabInputNotebookDiff) return input.modified;
    return undefined;
}
