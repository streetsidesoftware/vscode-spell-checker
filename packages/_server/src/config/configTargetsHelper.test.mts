import { mustBeDefined } from '@internal/common-utils/util';
import { searchForConfig } from 'cspell-lib';
import * as Path from 'path';
import { describe, expect, test } from 'vitest';
import { URI } from 'vscode-uri';

import type { WorkspaceConfigForDocument } from '../api.js';
import { __testing__, calculateConfigTargets } from './configTargetsHelper.mjs';
import type { DictionaryDef } from './cspellConfig/CustomDictionary.mjs';
import type { CSpellUserAndExtensionSettings } from './cspellConfig/index.mjs';
import { extractCSpellFileConfigurations, extractTargetDictionaries } from './documentSettings.mjs';

const { workspaceConfigToTargets, cspellToTargets, dictionariesToTargets, sortTargets } = __testing__;

const col = new Intl.Collator();

const oc = (...params: Parameters<typeof expect.objectContaining>) => expect.objectContaining(...params);

describe('Validate configTargetsHelper', () => {
    test('workspaceConfigToTargets in single root workspace', () => {
        const wConfig: WorkspaceConfigForDocument = {
            uri: URI.parse(import.meta.url).toString(),
            workspaceFile: undefined,
            workspaceFolder: URI.parse(new URL('.', import.meta.url).toString()).toString(),
            words: {
                user: true,
            },
            ignoreWords: {},
        };
        const r = [...workspaceConfigToTargets({ user: true, workspace: true, folder: true }, wConfig)];
        expect(r).toEqual([
            oc({
                kind: 'vscode',
                scope: 'user',
                name: 'User',
                docUri: expect.stringContaining('file:'),
                has: { words: true, ignoreWords: undefined },
            }),
            oc({
                kind: 'vscode',
                scope: 'workspace',
                name: 'Workspace',
                docUri: expect.stringContaining('file:'),
                has: { words: undefined, ignoreWords: undefined },
            }),
        ]);
        expect([...workspaceConfigToTargets({ user: false, workspace: true, folder: true }, wConfig)]).toEqual([
            oc({
                kind: 'vscode',
                scope: 'workspace',
                name: 'Workspace',
                docUri: expect.stringContaining('file:'),
                has: { words: undefined, ignoreWords: undefined },
            }),
        ]);
        expect([...workspaceConfigToTargets({ user: false, workspace: false, folder: true }, wConfig)]).toEqual([]);
    });

    test('workspaceConfigToTargets in multi root workspace', () => {
        const wConfig: WorkspaceConfigForDocument = {
            uri: URI.parse(import.meta.url).toString(),
            workspaceFile: 'file://workspace-file.code-workspace',
            workspaceFolder: URI.parse(new URL('.', import.meta.url).toString()).toString(),
            words: {
                user: true,
                folder: true,
            },
            ignoreWords: {
                folder: true,
            },
        };
        const r = [...workspaceConfigToTargets({ user: true, workspace: true, folder: true }, wConfig)];
        expect(r).toEqual([
            oc({
                kind: 'vscode',
                scope: 'user',
                name: 'User',
                docUri: wConfig.uri,
                has: { words: true, ignoreWords: undefined },
            }),
            oc({
                kind: 'vscode',
                scope: 'workspace',
                name: 'Workspace',
                docUri: wConfig.uri,
                has: { words: undefined, ignoreWords: undefined },
            }),
            oc({
                kind: 'vscode',
                scope: 'folder',
                name: 'Folder',
                docUri: wConfig.uri,
                has: { words: true, ignoreWords: true },
            }),
        ]);
        expect([...workspaceConfigToTargets({ workspace: true }, wConfig)]).toEqual([
            oc({
                kind: 'vscode',
                scope: 'workspace',
                name: 'Workspace',
                docUri: wConfig.uri,
                has: { words: undefined, ignoreWords: undefined },
            }),
        ]);
        expect([...workspaceConfigToTargets({ workspace: false }, wConfig)]).toEqual([]);
    });

    test('workspaceConfigToTargets with no workspace', () => {
        const wConfig: WorkspaceConfigForDocument = {
            uri: URI.parse(import.meta.url).toString(),
            workspaceFile: undefined,
            workspaceFolder: undefined,
            words: {
                user: true,
            },
            ignoreWords: {},
        };
        const r = [...workspaceConfigToTargets({ user: true, workspace: true, folder: true }, wConfig)];
        expect(r).toEqual([
            oc({
                kind: 'vscode',
                scope: 'user',
                name: 'User',
                docUri: wConfig.uri,
                has: { words: true, ignoreWords: undefined },
            }),
        ]);
        expect([...workspaceConfigToTargets({ user: false }, wConfig)]).toEqual([]);
    });

    test('cspellToTargets', async () => {
        const cfg = mustBeDefined(await searchForConfig(import.meta.dirname));
        const sources = extractCSpellFileConfigurations(cfg);
        const r = cspellToTargets({ cspell: true }, sources);
        expect(r).toEqual([
            oc({
                kind: 'cspell',
                name: '_server/cspell.json',
                scope: 'unknown',
                configUri: expect.stringContaining('_server/cspell.json'),
                has: { words: undefined, ignoreWords: undefined },
            }),
            oc({
                kind: 'cspell',
                name: expect.stringContaining('cspell.config.yaml'),
                scope: 'unknown',
                configUri: expect.not.stringContaining('_server/cspell.json'),
                has: { words: true, ignoreWords: true },
            }),
        ]);
        expect(cspellToTargets({ cspell: false }, sources)).toEqual([]);
    });

    test('dictionariesToTargets', async () => {
        const cfg = mustBeDefined(await searchForConfig(import.meta.dirname));
        const dictionaries = extractTargetDictionaries(cfg).concat([
            {
                name: 'local-words',
                path: Path.join(import.meta.dirname, 'local-words.txt'),
                addWords: true,
            },
            {
                name: 'user-words',
                path: Path.join(import.meta.dirname, 'user-words.txt'),
                addWords: true,
                scope: 'user',
            },
        ]);
        const r = sortTargets(dictionariesToTargets({ dictionaries: true }, dictionaries));
        expect(r).toEqual([
            oc({
                kind: 'dictionary',
                name: 'local-words',
                scope: 'unknown',
                dictionaryUri: expect.stringContaining('local-words.txt'),
            }),
            oc({
                kind: 'dictionary',
                name: 'cspell-words',
                scope: 'workspace',
                dictionaryUri: expect.stringContaining('cspell-words.txt'),
            }),
            oc({
                kind: 'dictionary',
                name: 'user-words',
                scope: 'user',
                dictionaryUri: expect.stringContaining('user-words.txt'),
            }),
        ]);
        expect(sortTargets(dictionariesToTargets({ dictionaries: false }, dictionaries))).toEqual([]);
    });

    test('calculateConfigTargets user', async () => {
        const wConfig: WorkspaceConfigForDocument = {
            uri: URI.parse(import.meta.url).toString(),
            workspaceFile: undefined,
            workspaceFolder: URI.parse(new URL('.', import.meta.url).toString()).toString(),
            words: {
                user: true,
            },
            ignoreWords: {},
        };
        const cfg = mustBeDefined(await searchForConfig(import.meta.dirname));
        const allowWordsToBeAddTo: CSpellUserAndExtensionSettings['allowWordsToBeAddTo'] = {
            cspell: true,
            user: true,
            workspace: true,
            dictionaries: true,
        };

        const settings = { ...cfg, allowWordsToBeAddTo };
        const r = await calculateConfigTargets(settings, wConfig);
        expect(r).toEqual([
            oc({
                kind: 'dictionary',
                name: 'cspell-words',
                scope: 'workspace',
                dictionaryUri: expect.stringContaining('cspell-words.txt'),
            }),
            oc({
                kind: 'cspell',
                name: '_server/cspell.json',
                scope: 'unknown',
                configUri: expect.stringContaining('_server/cspell.json'),
                has: { words: undefined, ignoreWords: undefined },
            }),
            oc({
                kind: 'cspell',
                name: expect.stringContaining('cspell.config.yaml'),
                scope: 'unknown',
                configUri: expect.not.stringContaining('_server/cspell.json'),
                has: { words: true, ignoreWords: true },
            }),
            oc({
                kind: 'vscode',
                scope: 'workspace',
                name: 'Workspace',
                docUri: expect.stringContaining('file:'),
                has: { words: undefined, ignoreWords: undefined },
            }),
            oc({
                kind: 'vscode',
                scope: 'user',
                name: 'User',
                docUri: expect.stringContaining('file:'),
                has: { words: true, ignoreWords: undefined },
            }),
        ]);
    });

    test('calculateConfigTargets keeps the defaults for missing allowWordsToBeAddTo keys', async () => {
        const wConfig: WorkspaceConfigForDocument = {
            uri: URI.parse(import.meta.url).toString(),
            workspaceFile: undefined,
            workspaceFolder: URI.parse(new URL('.', import.meta.url).toString()).toString(),
            words: {},
            ignoreWords: {},
        };
        const cfg = mustBeDefined(await searchForConfig(__dirname));
        const settings: CSpellUserAndExtensionSettings = { ...cfg, allowWordsToBeAddTo: { user: false } };
        const r = await calculateConfigTargets(settings, wConfig);
        expect(r).toEqual(
            expect.arrayContaining([
                oc({
                    kind: 'cspell',
                    name: '_server/cspell.json',
                }),
                oc({
                    kind: 'vscode',
                    scope: 'workspace',
                }),
            ]),
        );
        expect(r).not.toEqual(expect.arrayContaining([oc({ kind: 'vscode', scope: 'user' })]));
    });

    test('calculateConfigTargets workspace', async () => {
        const wConfig: WorkspaceConfigForDocument = {
            uri: URI.parse(import.meta.url).toString(),
            workspaceFile: undefined,
            workspaceFolder: URI.parse(new URL('.', import.meta.url).toString()).toString(),
            words: {
                workspace: true,
            },
            ignoreWords: {},
        };
        const cfg = mustBeDefined(await searchForConfig(import.meta.dirname));
        const defs: DictionaryDef[] = [cd('custom-words', 'path/to/custom-words.txt', false)];
        const dictionaries: string[] = (cfg.dictionaries || []).concat('custom-words');
        const allowWordsToBeAddTo: CSpellUserAndExtensionSettings['allowWordsToBeAddTo'] = {
            cspell: true,
            user: true,
            workspace: true,
        };
        const settings: CSpellUserAndExtensionSettings = { ...cfg, dictionaryDefinitions: defs, dictionaries, allowWordsToBeAddTo };
        const r = (await calculateConfigTargets(settings, wConfig)).sort(
            (a, b) => col.compare(a.kind, b.kind) || col.compare(a.name, b.name),
        );
        expect(r).toEqual([
            oc({
                kind: 'cspell',
                name: '_server/cspell.json',
                scope: 'unknown',
                configUri: expect.stringContaining('_server/cspell.json'),
                has: { words: undefined, ignoreWords: undefined },
            }),
            oc({
                kind: 'cspell',
                name: expect.stringContaining('cspell.config.yaml'),
                scope: 'unknown',
                configUri: expect.not.stringContaining('_server/cspell.json'),
                has: { words: true, ignoreWords: true },
            }),
            // oc({
            //     kind: 'dictionary',
            //     name: 'custom-words',
            //     scope: 'unknown',
            //     dictionaryUri: expect.stringContaining('custom-words.txt'),
            // }),
            oc({
                kind: 'vscode',
                scope: 'user',
                name: 'User',
                docUri: expect.stringContaining('file:'),
                has: { words: undefined, ignoreWords: undefined },
            }),
            oc({
                kind: 'vscode',
                scope: 'workspace',
                name: 'Workspace',
                docUri: expect.stringContaining('file:'),
                has: { words: true, ignoreWords: undefined },
            }),
        ]);
    });
});

function cd(name: string, path: string, addWords?: boolean, noSuggest?: boolean): DictionaryDef {
    return {
        name,
        path,
        addWords,
        noSuggest,
    };
}
