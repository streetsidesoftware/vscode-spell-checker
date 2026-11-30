import type { TextEdit } from 'vscode';

/**
 * The part of the language client's protocol-to-code converter that the extension uses.
 * It has its own Language Server Protocol types, so the exported declarations don't import `vscode-languageclient`.
 */
export interface Converter {
    asTextEdit(textEdit: LsTextEdit): TextEdit;
}

interface LsPosition {
    line: number;
    character: number;
}

interface LsRange {
    start: LsPosition;
    end: LsPosition;
}

interface LsTextEdit {
    range: LsRange;
    newText: string;
}
