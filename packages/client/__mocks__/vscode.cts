import { createVSCodeMock } from 'jest-mock-vscode';
import { vi } from 'vitest';

const vscode = createVSCodeMock(vi);

// jest-mock-vscode doesn't implement the tab inputs. This file is parsed as JavaScript, so it has no types.
/* eslint-disable @typescript-eslint/no-extraneous-class -- the code checks tab inputs with instanceof. */
class TabInputText {
    constructor(uri) {
        this.uri = uri;
    }
}

class TabInputTextDiff {
    constructor(original, modified) {
        this.original = original;
        this.modified = modified;
    }
}

class TabInputCustom {
    constructor(uri, viewType) {
        this.uri = uri;
        this.viewType = viewType;
    }
}

class TabInputNotebook {
    constructor(uri, notebookType) {
        this.uri = uri;
        this.notebookType = notebookType;
    }
}

class TabInputNotebookDiff {
    constructor(original, modified, notebookType) {
        this.original = original;
        this.modified = modified;
        this.notebookType = notebookType;
    }
}

class TabInputTerminal {}

module.exports = Object.assign(vscode, {
    TabInputText,
    TabInputTextDiff,
    TabInputCustom,
    TabInputNotebook,
    TabInputNotebookDiff,
    TabInputTerminal,
});
