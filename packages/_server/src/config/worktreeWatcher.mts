import { logError } from '@internal/common-utils/log';
import type { Connection, Disposable, FileSystemWatcher } from 'vscode-languageserver/node';
import { DidChangeWatchedFilesNotification, WatchKind } from 'vscode-languageserver/node';

/**
 * Asks the client to watch the worktree records of repositories, so the nested worktrees can be read again when a
 * worktree is added, moved, or removed.
 */
export class WorktreeWatcher implements Disposable {
    #watchedKey = '';
    #registration: Promise<Disposable | undefined> | undefined;
    #listener: Disposable;

    /**
     * @param connection - the connection to the client, which does the watching.
     * @param onChange - called when a watched record changes.
     */
    constructor(
        private connection: Connection,
        onChange: () => void,
    ) {
        this.#listener = connection.onDidChangeWatchedFiles(() => onChange());
    }

    /**
     * Watch the worktree records of these repositories, and stop watching any others.
     * @param gitFolders - the repositories' git folders, from `findGitFolder`.
     */
    async watch(gitFolders: URL[]): Promise<void> {
        const baseUris = [...new Set(gitFolders.map((url) => url.href))].sort();
        const key = baseUris.join('\n');
        if (key === this.#watchedKey) return;
        this.#watchedKey = key;
        const previous = this.#registration;
        this.#registration = baseUris.length ? this.#register(baseUris) : undefined;
        (await previous)?.dispose();
        await this.#registration;
    }

    async #register(baseUris: string[]): Promise<Disposable | undefined> {
        // Only the records themselves: git also writes each worktree's index, HEAD, and logs in its record.
        const watchers: FileSystemWatcher[] = baseUris.flatMap((baseUri) => [
            { globPattern: { baseUri, pattern: 'worktrees/*' }, kind: WatchKind.Create | WatchKind.Delete },
            { globPattern: { baseUri, pattern: 'worktrees/*/gitdir' } },
        ]);
        try {
            return await this.connection.client.register(DidChangeWatchedFilesNotification.type, { watchers });
        } catch (e) {
            logError(`Unable to watch the worktree records: ${e}`);
            return undefined;
        }
    }

    dispose(): void {
        this.#listener.dispose();
        const registration = this.#registration;
        this.#registration = undefined;
        this.#watchedKey = '';
        registration?.then((r) => r?.dispose()).catch(() => undefined);
    }
}

// cspell:ignore gitdir
