import { afterEach, describe, expect, test, vi } from 'vitest';
import type { TabGroup, TextEditor } from 'vscode';
import { EventEmitter, TabInputText, Uri, window } from 'vscode';

import { syncVisibleDocuments } from './syncVisibleDocuments.mjs';

vi.mock('vscode');

const mutableWindow = window as { visibleTextEditors: readonly TextEditor[] };
const mutableTabGroups = window.tabGroups as { all: readonly TabGroup[] };

const tabUri = Uri.file('/repo/tab.md');
const editorUri = Uri.file('/repo/editor.md');

describe('syncVisibleDocuments', () => {
    afterEach(() => {
        mutableWindow.visibleTextEditors = [];
        mutableTabGroups.all = [];
        vi.clearAllMocks();
    });

    test.each`
        trigger
        ${'tabs change'}
        ${'visible editors change'}
        ${'server starts'}
    `('sends the visible documents when the $trigger', ({ trigger }) => {
        const { send, fire } = setup();
        fire[trigger as keyof typeof fire]();
        expect(send).toHaveBeenCalledExactlyOnceWith([tabUri.toString(), editorUri.toString()]);
    });

    test('a document in a tab and an editor is sent once', () => {
        const { send, fire } = setup(tabUri);
        fire['tabs change']();
        expect(send).toHaveBeenCalledExactlyOnceWith([tabUri.toString()]);
    });

    test('nothing is sent after it is disposed', () => {
        const { send, fire, disposable } = setup();
        disposable.dispose();
        fire['server starts']();
        expect(send).not.toHaveBeenCalled();
    });
});

function setup(visibleEditorUri = editorUri) {
    mutableTabGroups.all = [{ tabs: [{ input: new TabInputText(tabUri) }] } as unknown as TabGroup];
    mutableWindow.visibleTextEditors = [{ document: { uri: visibleEditorUri } } as TextEditor];
    const send = vi.fn();
    const serverStarted: EventEmitter<void> = new EventEmitter();
    const disposable = syncVisibleDocuments(send, serverStarted.event);
    const fire = {
        'tabs change': () => vi.mocked(window.tabGroups.onDidChangeTabs).mock.calls[0][0]({ opened: [], closed: [], changed: [] }),
        'visible editors change': () => vi.mocked(window.onDidChangeVisibleTextEditors).mock.calls[0][0]([]),
        'server starts': () => serverStarted.fire(),
    };
    return { send, fire, disposable };
}
