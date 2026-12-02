import { afterEach, describe, expect, test, vi } from 'vitest';
import type { TabGroup, TextEditor } from 'vscode';
import {
    TabInputCustom,
    TabInputNotebook,
    TabInputNotebookDiff,
    TabInputTerminal,
    TabInputText,
    TabInputTextDiff,
    Uri,
    window,
} from 'vscode';

import { findVisibleUris } from './visibleUris.mjs';

vi.mock('vscode');

const mutableWindow = window as { visibleTextEditors: readonly TextEditor[] };
const mutableTabGroups = window.tabGroups as { all: readonly TabGroup[] };

describe('findVisibleUris', () => {
    afterEach(() => {
        mutableWindow.visibleTextEditors = [];
        mutableTabGroups.all = [];
    });

    test('no tabs and no editors', () => {
        expect(findVisibleUris()).toEqual([]);
    });

    test('every kind of tab with a document, and visible editors', () => {
        const uri = (name: string) => Uri.file(`/repo/${name}`);
        setTabInputs(
            [new TabInputText(uri('text.md')), new TabInputTextDiff(uri('original.md'), uri('modified.md'))],
            [new TabInputCustom(uri('image.svg'), 'imagePreview'), new TabInputTerminal()],
            [new TabInputNotebook(uri('a.ipynb'), 'jupyter'), new TabInputNotebookDiff(uri('b0.ipynb'), uri('b.ipynb'), 'jupyter')],
        );
        mutableWindow.visibleTextEditors = [{ document: { uri: uri('editor.md') } } as TextEditor];

        expect(findVisibleUris().map((u) => u.toString())).toEqual(
            ['text.md', 'modified.md', 'image.svg', 'a.ipynb', 'b.ipynb', 'editor.md'].map((name) => uri(name).toString()),
        );
    });
});

function setTabInputs(...groups: unknown[][]): void {
    mutableTabGroups.all = groups.map((inputs) => ({ tabs: inputs.map((input) => ({ input })) }) as unknown as TabGroup);
}
