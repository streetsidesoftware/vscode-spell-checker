import type { Disposable, Event } from 'vscode';
import { Disposable as VSCodeDisposable, window } from 'vscode';

import { findVisibleUris } from '../vscode/visibleUris.mjs';

/**
 * Keep the server's list of visible documents up to date.
 *
 * @param send - sends the URIs of the visible documents to the server.
 * @param onDidStartServer - fires each time the server starts, so a restarted server gets the list again.
 */
export function syncVisibleDocuments(send: (uris: string[]) => void, onDidStartServer: Event<void>): Disposable {
    return VSCodeDisposable.from(
        window.tabGroups.onDidChangeTabs(sendVisibleUris),
        window.onDidChangeVisibleTextEditors(sendVisibleUris),
        onDidStartServer(sendVisibleUris),
    );

    function sendVisibleUris() {
        send([...new Set(findVisibleUris().map((uri) => uri.toString()))]);
    }
}
