import { afterEach, describe, expect, test, vi } from 'vitest';
import type { TabGroup, TextEditor } from 'vscode';
import { Uri, window } from 'vscode';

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

    test('tabs, the modified side of a diff, and visible editors', () => {
        const text = Uri.file('/repo/text.md');
        const original = Uri.file('/repo/original.md');
        const modified = Uri.file('/repo/modified.md');
        const editor = Uri.file('/repo/editor.md');
        setTabInputs([{ uri: text }, { original, modified }], [{ viewType: 'terminal' }]);
        mutableWindow.visibleTextEditors = [{ document: { uri: editor } } as TextEditor];

        expect(findVisibleUris().map((uri) => uri.toString())).toEqual([text, modified, editor].map((uri) => uri.toString()));
    });
});

function setTabInputs(...groups: unknown[][]): void {
    mutableTabGroups.all = groups.map((inputs) => ({ tabs: inputs.map((input) => ({ input })) }) as unknown as TabGroup);
}
