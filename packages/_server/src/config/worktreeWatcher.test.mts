import { describe, expect, test, vi } from 'vitest';
import type { Connection, DidChangeWatchedFilesParams, Disposable, NotificationHandler } from 'vscode-languageserver/node';
import { DidChangeWatchedFilesNotification, WatchKind } from 'vscode-languageserver/node';

import { WorktreeWatcher } from './worktreeWatcher.mjs';

const repoA = new URL('file:///repos/a/.git/');
const repoB = new URL('file:///repos/b/.git/');

describe('WorktreeWatcher', () => {
    test('watches the worktree records of each repository', async () => {
        const { connection, register } = createConnection();
        const watcher = new WorktreeWatcher(connection, () => undefined);

        await watcher.watch([repoB, repoA, repoA]);

        expect(register).toHaveBeenCalledTimes(1);
        expect(register).toHaveBeenCalledWith(DidChangeWatchedFilesNotification.type, {
            watchers: [
                { globPattern: { baseUri: repoA.href, pattern: 'worktrees/*' }, kind: WatchKind.Create | WatchKind.Delete },
                { globPattern: { baseUri: repoA.href, pattern: 'worktrees/*/gitdir' } },
                { globPattern: { baseUri: repoB.href, pattern: 'worktrees/*' }, kind: WatchKind.Create | WatchKind.Delete },
                { globPattern: { baseUri: repoB.href, pattern: 'worktrees/*/gitdir' } },
            ],
        });
    });

    test('the same repositories are not registered again', async () => {
        const { connection, register } = createConnection();
        const watcher = new WorktreeWatcher(connection, () => undefined);

        await watcher.watch([repoA]);
        await watcher.watch([repoA]);

        expect(register).toHaveBeenCalledTimes(1);
    });

    test('a change of repositories replaces the registration', async () => {
        const { connection, register, registrations } = createConnection();
        const watcher = new WorktreeWatcher(connection, () => undefined);

        await watcher.watch([repoA]);
        await watcher.watch([repoA, repoB]);
        await watcher.watch([]);

        expect(register).toHaveBeenCalledTimes(2);
        expect(registrations.map((r) => r.dispose.mock.calls.length)).toEqual([1, 1]);
    });

    test('a watched change calls onChange', async () => {
        const { connection, sendWatchedFilesChange } = createConnection();
        const onChange = vi.fn();
        const watcher = new WorktreeWatcher(connection, onChange);
        await watcher.watch([repoA]);

        sendWatchedFilesChange({ changes: [{ uri: repoA.href + 'worktrees/wt/gitdir', type: 1 }] });

        expect(onChange).toHaveBeenCalledTimes(1);
    });

    test('a failed registration does not throw', async () => {
        const { connection, register } = createConnection();
        register.mockRejectedValueOnce(new Error('not supported'));
        const watcher = new WorktreeWatcher(connection, () => undefined);

        await expect(watcher.watch([repoA])).resolves.toBeUndefined();
    });

    test('dispose stops listening and removes the registration', async () => {
        const { connection, registrations, listener } = createConnection();
        const watcher = new WorktreeWatcher(connection, () => undefined);
        await watcher.watch([repoA]);

        watcher.dispose();
        await Promise.resolve();

        expect(listener.dispose).toHaveBeenCalledTimes(1);
        expect(registrations[0].dispose).toHaveBeenCalledTimes(1);
    });
});

function createConnection() {
    const registrations: { dispose: ReturnType<typeof vi.fn> }[] = [];
    const listener = { dispose: vi.fn() };
    let handler: NotificationHandler<DidChangeWatchedFilesParams> | undefined;
    const register = vi.fn(async (): Promise<Disposable> => {
        const registration = { dispose: vi.fn() };
        registrations.push(registration);
        return registration;
    });
    const connection = {
        client: { register },
        onDidChangeWatchedFiles: (fn: NotificationHandler<DidChangeWatchedFilesParams>) => {
            handler = fn;
            return listener;
        },
    } as unknown as Connection;

    function sendWatchedFilesChange(params: DidChangeWatchedFilesParams) {
        handler?.(params);
    }

    return { connection, register, registrations, listener, sendWatchedFilesChange };
}

// cspell:ignore gitdir
