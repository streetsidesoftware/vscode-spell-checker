import { describe, expectTypeOf, test } from 'vitest';
import type { CodeAction, CodeActionParams, Command, LanguageClient, TextEdit } from 'vscode-languageclient/node';

import type { Converter, LsCodeAction, LsCodeActionParams, LsCommand } from './types.js';

// These checks fail at compile time when a `vscode-languageclient` type no longer matches its shadow.

describe('Shadow types match vscode-languageclient', () => {
    test('code action results can be used as the real types', () => {
        expectTypeOf<LsCommand>().toExtend<Command>();
        expectTypeOf<LsCodeAction>().toExtend<CodeAction>();
    });

    test('the real types can be passed where the shadow types are expected', () => {
        expectTypeOf<CodeActionParams>().toExtend<LsCodeActionParams>();
        expectTypeOf<TextEdit>().toExtend<Parameters<Converter['asTextEdit']>[0]>();
        expectTypeOf<LanguageClient['protocol2CodeConverter']>().toExtend<Converter>();
    });
});
