// Shadow types for the parts of `vscode-languageclient` that the extension uses.
// They keep `vscode-languageclient` out of the exported declarations.

import type { TextEdit } from 'vscode';

/**
 * The part of the language client's protocol-to-code converter that the extension uses.
 */
export interface Converter {
    asTextEdit(textEdit: LsTextEdit): TextEdit;
}

export interface LsCodeActionParams {
    textDocument: { uri: string };
    range: LsRange;
    context: { diagnostics: LsDiagnostic[] };
}

export interface LsCommand {
    title: string;
    command: string;
    arguments?: unknown[];
}

export interface LsCodeAction {
    title: string;
    kind?: string;
    command?: LsCommand;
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

interface LsMarkupContent {
    kind: string;
    value: string;
}

interface LsDiagnostic {
    range: LsRange;
    message: string | LsMarkupContent;
    severity?: number;
    source?: string;
}
