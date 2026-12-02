import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import nodeModule from 'node:module';
import { pathToFileURL } from 'node:url';

import type { Pattern } from 'cspell-lib';
import * as cspell from 'cspell-lib';
import { getDefaultSettings } from 'cspell-lib';
import * as Path from 'path';
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import type { ConfigurationItem, Connection, WorkspaceFolder } from 'vscode-languageserver/node';
import { URI as Uri } from 'vscode-uri';

import { addWorktree, createRepoWithWorktree } from '../test/gitWorktree.mjs';
import { createMockServerSideApi } from '../test/test.api.js';
import { extendExpect } from '../test/test.matchers.js';
import type { CSpellUserAndExtensionSettings } from './cspellConfig/index.mjs';
import type { ExcludedByMatch } from './documentSettings.mjs';
import {
    __testing__,
    correctBadSettings,
    debugExports,
    DocumentSettings,
    isUriAllowedBySettings,
    isUriBlockedBySettings,
} from './documentSettings.mjs';
import { isFileTypeEnabled } from './extractEnabledFileTypes.mjs';
import { normalizeWindowsUrl } from './urlUtil.mjs';
import { getConfiguration, getWorkspaceFolders } from './vscode.config.mjs';

const { toEqualCaseInsensitive: expectToEqualCaseInsensitive } = extendExpect(expect);

const oc = (...params: Parameters<typeof expect.objectContaining>) => expect.objectContaining(...params);

vi.mock('vscode-languageserver/node');
vi.mock('./vscode.config.mjs');
vi.mock('node:module', () => ({
    default: {
        findPackageJSON: vi.fn(),
    },
}));

// eslint-disable-next-line n/no-unsupported-features/node-builtins
const mockFindPackageJSON = vi.mocked(nodeModule.findPackageJSON);

const mockGetWorkspaceFolders = vi.mocked(getWorkspaceFolders);
const mockGetConfiguration = vi.mocked(getConfiguration);
const pathWorkspaceServer = Path.resolve(Path.join(import.meta.dirname, '..', '..'));
const pathWorkspaceRoot = Path.resolve(Path.join(pathWorkspaceServer, '..', '..'));
const pathWorkspaceClient = Path.resolve(Path.join(pathWorkspaceServer, '..', 'client'));
const pathSampleSourceFiles = Path.join(pathWorkspaceServer, 'sampleSourceFiles');
const workspaceFolderServer: WorkspaceFolder = {
    uri: Uri.file(pathWorkspaceServer).toString(),
    name: '_server',
};
const workspaceFolderRoot: WorkspaceFolder = {
    uri: Uri.file(pathWorkspaceRoot).toString(),
    name: 'vscode-spell-checker',
};
const workspaceFolderClient: WorkspaceFolder = {
    uri: Uri.file(pathWorkspaceClient).toString(),
    name: 'client',
};

const cspellConfigInVsCode: CSpellUserAndExtensionSettings = {
    name: 'Mock VS Code Config',
    ignorePaths: ['${workspaceFolder:_server}/**/*.json'],
    import: [
        '${workspaceFolder:_server}/sampleSourceFiles/overrides/cspell.json',
        '${workspaceFolder:_server}/sampleSourceFiles/cSpell.json',
    ],
    enabledLanguageIds: ['typescript', 'javascript', 'php', 'json', 'jsonc'],
    mergeCSpellSettings: true,
    useLocallyInstalledCSpellDictionaries: true,
};

const sampleFiles = {
    sampleClientEsLint: Path.resolve(pathWorkspaceRoot, 'packages/client/.eslintrc.js'),
    sampleClientReadme: Path.resolve(pathWorkspaceRoot, 'packages/client/README.md'),
    sampleNodePackage: require.resolve('eslint'),
    sampleSamplesReadme: Path.resolve(pathWorkspaceRoot, 'samples/custom-dictionary/README.md'),
    sampleServerCSpell: Path.resolve(pathWorkspaceRoot, 'packages/_server/cspell.json'),
    sampleServerPackageLock: Path.resolve(pathWorkspaceRoot, 'packages/_server/package-lock.json'),
};

const configFiles = {
    rootConfigJson: Path.resolve(pathWorkspaceRoot, 'cspell.json'),
    rootConfigYaml: Path.resolve(pathWorkspaceRoot, 'cspell.config.yaml'),
    clientConfig: Path.resolve(pathWorkspaceClient, 'cspell.json'),
    serverConfig: Path.resolve(pathWorkspaceServer, 'cspell.json'),
    rootConfigVSCode: Path.resolve(pathWorkspaceRoot, '.vscode/cSpell.json'),
    clientConfigVSCode: Path.resolve(pathWorkspaceClient, '.vscode/cspell.json'),
    serverConfigVSCode: Path.resolve(pathWorkspaceServer, '.vscode/cspell.json'),
};

// const ac: typeof expect.arrayContaining = (...p) => expect.arrayContaining(...p);

describe('Validate DocumentSettings', () => {
    beforeEach(() => {
        // Clear all mock instances and calls to constructor and all methods:
        mockGetWorkspaceFolders.mockClear();
        // Default to not finding any bundled dict packages (simulates "not installed")
        mockFindPackageJSON.mockReset();
    });

    test('version', async () => {
        const docSettings = newDocumentSettings();
        expect(docSettings.version).toEqual(0);
        await docSettings.resetSettings();
        expect(docSettings.version).toEqual(1);
    });

    test('checks isUriAllowed', () => {
        expect(isUriAllowedBySettings(Uri.parse(import.meta.url).toString(), {})).toBe(true);
    });

    test('checks isUriBlocked', () => {
        const uriFile = Uri.parse(import.meta.url);
        expect(isUriBlockedBySettings(uriFile.toString(), {})).toBe(false);

        const uriGit = uriFile.with({ scheme: 'debug' });

        expect(isUriBlockedBySettings(uriGit.toString(), {})).toBe(true);
    });

    test.each`
        scheme           | settings                                           | expected
        ${'file'}        | ${{}}                                              | ${true}
        ${'memfs'}       | ${{}}                                              | ${false}
        ${'memfs'}       | ${{ enabledSchemes: { memfs: true } }}             | ${true}
        ${'memfs'}       | ${{ enabledSchemes: { '*': true } }}               | ${true}
        ${'memfs'}       | ${{ enabledSchemes: { '*': true, memfs: false } }} | ${false}
        ${'output'}      | ${{ enabledSchemes: { '*': true } }}               | ${false}
        ${'debug'}       | ${{ enabledSchemes: { '*': true } }}               | ${false}
        ${'git'}         | ${{ enabledSchemes: { '*': true } }}               | ${false}
        ${'file'}        | ${{ enabledSchemes: { '*': false } }}              | ${true}
        ${'vscode-vfs'}  | ${{}}                                              | ${true}
        ${'constructor'} | ${{ enabledSchemes: { '*': true } }}               | ${true}
        ${'toString'}    | ${{ enabledSchemes: { '*': true } }}               | ${true}
        ${'__proto__'}   | ${{ enabledSchemes: { '*': true } }}               | ${true}
        ${'constructor'} | ${{}}                                              | ${false}
        ${'__proto__'}   | ${{ enabledSchemes: { ['__proto__']: true } }}     | ${true}
    `('isUriAllowedBySettings scheme: $scheme settings: $settings', ({ scheme, settings, expected }) => {
        const uri = Uri.parse(import.meta.url).with({ scheme });
        expect(isUriAllowedBySettings(uri.toString(), settings)).toBe(expected);
    });

    test.each`
        scheme           | settings                              | expected
        ${'file'}        | ${{}}                                 | ${false}
        ${'memfs'}       | ${{}}                                 | ${false}
        ${'memfs'}       | ${{ enabledSchemes: { '*': false } }} | ${true}
        ${'memfs'}       | ${{ enabledSchemes: { '*': true } }}  | ${false}
        ${'git'}         | ${{ enabledSchemes: { '*': true } }}  | ${true}
        ${'constructor'} | ${{ enabledSchemes: { '*': false } }} | ${true}
    `('isUriBlockedBySettings scheme: $scheme settings: $settings', ({ scheme, settings, expected }) => {
        const uri = Uri.parse(import.meta.url).with({ scheme });
        expect(isUriBlockedBySettings(uri.toString(), settings)).toBe(expected);
    });

    test('folders', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderClient, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        const docSettings = newDocumentSettings();

        const folders = await docSettings.folders;
        expect(folders).toBe(mockFolders);
    });

    test('tests register config path', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));

        const docSettings = newDocumentSettings();
        const configFile = Path.join(pathSampleSourceFiles, 'cSpell.json');
        expect(docSettings.version).toEqual(0);
        await docSettings.registerConfigurationFile(configFile);
        expect(docSettings.version).toEqual(1);
        expect(docSettings.configsToImport).toContain(configFile);
    });

    test('test getSettings', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderClient, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([cspellConfigInVsCode, {}]));
        const docSettings = newDocumentSettings();
        const configFile = Path.join(pathSampleSourceFiles, 'cspell-ext.json');
        await docSettings.registerConfigurationFile(configFile);

        const settings = await docSettings.getSettings({ uri: Uri.parse(import.meta.url).toString() });
        expect(settings.enabled).toBeUndefined();
        expect(settings.language).toBe('en-gb');
    });

    test('getSettings does not crash on a non-standard URI scheme', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderClient, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([cspellConfigInVsCode, {}]));
        const docSettings = newDocumentSettings();
        const configFile = Path.join(pathSampleSourceFiles, 'cspell-ext.json');
        await docSettings.registerConfigurationFile(configFile);

        // `_custom_readonly:` starts with `_`, which is not a valid WHATWG URL scheme. Before the
        // fix `new URL()` threw `ERR_INVALID_URL`, settings resolution fell into the error path,
        // and the document got the empty fallback settings (where `language` is undefined).
        const badUri = '_custom_readonly:/temp/readonly/Some File (abc123)';
        const settings = await docSettings.getSettings({ uri: badUri });
        // Settings are fully resolved rather than the empty error fallback.
        expect(settings.language).toBeDefined();
    });

    test('test getSettings workspaceRootPath', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderClient, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(
            Promise.resolve([{ ...cspellConfigInVsCode, workspaceRootPath: '${workspaceFolder:client}' }, {}]),
        );
        const docSettings = newDocumentSettings();
        const configFile = Path.join(pathSampleSourceFiles, 'cspell-ext.json');
        await docSettings.registerConfigurationFile(configFile);

        const settings = await docSettings.getSettings({ uri: Uri.parse(import.meta.url).toString() });
        expect(settings.workspaceRootPath?.toLowerCase()).toBe(pathWorkspaceClient.toLowerCase());
    });

    test('test isExcluded', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([{}, {}]));
        const docSettings = newDocumentSettings();
        const configFile = Path.join(pathSampleSourceFiles, 'cSpell.json');
        await docSettings.registerConfigurationFile(configFile);

        const result = await docSettings.isExcluded(Uri.parse(import.meta.url).toString());
        expect(result).toBe(false);
    });

    test('test enableFiletypes', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(
            Promise.resolve([{ ...cspellConfigInVsCode, enableFiletypes: ['!typescript', '!javascript', 'pug'] }, {}]),
        );
        const docSettings = newDocumentSettings();
        const configFile = Path.join(pathSampleSourceFiles, 'cSpell.json');
        await docSettings.registerConfigurationFile(configFile);

        const settings = await docSettings.getSettings({ uri: Uri.parse(import.meta.url).toString() });
        expect(settings.enabledLanguageIds).toBeUndefined();
        expect(settings.enabledFileTypes).toEqual({
            javascript: false,
            json: true,
            jsonc: true,
            php: true,
            pug: true,
            typescript: false,
        });
    });

    test('applyEnableFiletypes', () => {
        const settings: CSpellUserAndExtensionSettings = {
            enabledLanguageIds: ['typescript', 'markdown', 'plaintext', 'json'],
            enableFiletypes: ['!json', '!!!javascript'],
            enabledFileTypes: { typescript: true, plaintext: false, FreeFormFortran: true, json: true },
        };
        Object.freeze(settings);
        const r = __testing__.applyEnabledFileTypes(settings);
        expect(r.enabledLanguageIds).toBeUndefined();
        expect(r.enabledFileTypes).toEqual({
            FreeFormFortran: true,
            javascript: false,
            json: true,
            markdown: true,
            plaintext: false,
            typescript: true,
        });
    });

    test.each`
        languageId       | settings                                                                      | expected
        ${'typescript'}  | ${{}}                                                                         | ${false}
        ${'typescript'}  | ${{ enableFiletypes: ['typescript'] }}                                        | ${true}
        ${'typescript'}  | ${{ enableFiletypes: ['!!!typescript'], enabledLanguageIds: ['typescript'] }} | ${false}
        ${'javascript'}  | ${{ enableFiletypes: ['typescript'], checkOnlyEnabledFileTypes: false }}      | ${true}
        ${'javascript'}  | ${{ enableFiletypes: ['typescript'], checkOnlyEnabledFileTypes: true }}       | ${false}
        ${'javascript'}  | ${{ enableFiletypes: ['!javascript'], checkOnlyEnabledFileTypes: false }}     | ${false}
        ${'typescript'}  | ${{ enableFiletypes: ['*'] }}                                                 | ${true}
        ${'typescript'}  | ${{ enableFiletypes: ['*'], checkOnlyEnabledFileTypes: true }}                | ${true}
        ${'typescript'}  | ${{ enableFiletypes: ['*'], checkOnlyEnabledFileTypes: false }}               | ${true}
        ${'typescript'}  | ${{ enableFiletypes: ['!*'], checkOnlyEnabledFileTypes: true }}               | ${false}
        ${'typescript'}  | ${{ enableFiletypes: ['!*'], checkOnlyEnabledFileTypes: false }}              | ${true}
        ${'java'}        | ${{ enableFiletypes: ['!*', 'java'], checkOnlyEnabledFileTypes: true }}       | ${true}
        ${'toString'}    | ${{}}                                                                         | ${false}
        ${'constructor'} | ${{ enableFiletypes: ['typescript'] }}                                        | ${false}
        ${'__proto__'}   | ${{}}                                                                         | ${false}
    `('isLanguageEnabled $languageId $settings', ({ languageId, settings, expected }) => {
        expect(isFileTypeEnabled(languageId, settings)).toBe(expected);
    });

    test('isExcludedBy', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([{}, {}]));
        const docSettings = newDocumentSettings();
        const configFile = Path.join(pathSampleSourceFiles, 'cSpell.json');
        await docSettings.registerConfigurationFile(configFile);

        const result = await docSettings.calcExcludedBy(Uri.parse(import.meta.url).toString());
        expect(result).toHaveLength(0);
    });

    test('test extractTargetDictionaries', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderClient, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([cspellConfigInVsCode, {}]));
        const docSettings = newDocumentSettings();
        const settings = await docSettings.getSettings({ uri: Uri.parse(import.meta.url).toString() });
        const d = docSettings.extractTargetDictionaries(settings);
        expect(d).toEqual([
            expect.objectContaining({
                addWords: true,
                name: 'cspell-words',
            }),
        ]);
    });

    test('test extractCSpellConfigurationFiles', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderClient, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([cspellConfigInVsCode, {}]));
        const docSettings = newDocumentSettings();
        const settings = await docSettings.getSettings({ uri: Uri.parse(import.meta.url).toString() });
        const files = docSettings.extractCSpellConfigurationFiles(settings);
        expect(files.map((f) => f.toString())).toEqual(
            expect.arrayContaining([Uri.file(Path.join(pathWorkspaceServer, 'cspell.json')).toString()]),
        );
    });

    test('test extractCSpellFileConfigurations', async () => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderClient, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([cspellConfigInVsCode, {}]));
        const docSettings = newDocumentSettings();
        const settings = await docSettings.getSettings({ uri: Uri.parse(import.meta.url).toString() });
        const configs = docSettings.extractCSpellFileConfigurations(settings);
        expect(configs.map((c) => c.name)).toEqual([
            shortPathName(Path.join(pathWorkspaceServer, 'cspell.json')),
            shortPathName(Path.join(pathWorkspaceRoot, 'cspell.config.yaml')),
            'sampleSourceFiles/cSpell.json',
            'sampleSourceFiles/cspell-ext.json',
            'overrides/cspell.json',
        ]);
    });

    interface IsExcludeByTest {
        filename: string;
        expected: ExcludedByMatch[];
    }

    const pathCspellExcludeTests = Path.resolve(pathWorkspaceServer, 'sampleSourceFiles/cspell-exclude-tests.json');

    function ocGlob(glob: string, root: string = pathWorkspaceServer, source?: string) {
        return source ? oc({ glob, root, source }) : oc({ glob, root });
    }

    function matchString(s: string) {
        return expectToEqualCaseInsensitive(s);
    }

    function ex(cfgFile: string, glob: string, root?: string) {
        cfgFile = Path.resolve(pathWorkspaceRoot, cfgFile);
        root = root || Path.dirname(cfgFile);
        const filename = matchString(cfgFile);
        return {
            glob: ocGlob(glob, matchString(root), filename),
            settings: oc({ source: oc({ filename }) }),
        };
    }

    test.each`
        filename                               | expected
        ${sampleFiles.sampleClientEsLint}      | ${[ex(pathCspellExcludeTests, '.eslintrc.js', pathWorkspaceRoot)]}
        ${sampleFiles.sampleSamplesReadme}     | ${[ex(pathCspellExcludeTests, 'samples', pathWorkspaceRoot)]}
        ${sampleFiles.sampleClientEsLint}      | ${[ex(pathCspellExcludeTests, '.eslintrc.js', pathWorkspaceRoot)]}
        ${sampleFiles.sampleClientReadme}      | ${[]}
        ${sampleFiles.sampleServerPackageLock} | ${[ex(pathCspellExcludeTests, 'package-lock.json', pathWorkspaceRoot), ex('cspell.config.yaml', 'package-lock.json', pathWorkspaceRoot)]}
    `('isExcludedBy $filename', async ({ filename, expected }: IsExcludeByTest) => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderClient, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([{ mergeCSpellSettings: true }, {}]));
        const docSettings = newDocumentSettings();
        const configFile = Path.join(pathSampleSourceFiles, 'cspell-exclude-tests.json');
        await docSettings.registerConfigurationFile(configFile);

        const uri = Uri.file(Path.resolve(pathWorkspaceRoot, filename)).toString();
        const result = await docSettings.calcExcludedBy(uri);
        const rSimplified = result
            .map(({ glob, settings }) => ({ glob, source: settings.source }))
            .map(({ glob, source }) => ({ glob, settings: { source: { name: source?.name, filename: source?.filename } } }));

        // console.log('%o', rSimplified);
        expect(rSimplified).toEqual(expected);
    });

    test.each`
        filename                                             | expected
        ${sampleFiles.sampleNodePackage}                     | ${true}
        ${Path.join(import.meta.dirname, 'temp/my_file.js')} | ${true}
        ${sampleFiles.sampleClientEsLint}                    | ${false}
        ${sampleFiles.sampleServerPackageLock}               | ${false}
    `('isGitIgnored $filename', async ({ filename, expected }: IsExcludeByTest) => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderClient, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([{}, {}]));
        const docSettings = newDocumentSettings();
        await docSettings.registerConfigurationFile(Path.join(pathWorkspaceRoot, 'cSpell.json'));

        const uri = Uri.file(Path.resolve(pathWorkspaceRoot, filename));
        const result = await docSettings.isGitIgnored(uri);
        expect(result).toEqual(expected);
    });

    describe('ignorePathPresets with the repository as the workspace folder', () => {
        let tempDir = '';
        let repo = '';

        beforeAll(async () => {
            const packageTempDir = Path.join(pathWorkspaceServer, 'temp');
            await mkdir(packageTempDir, { recursive: true });
            tempDir = await mkdtemp(Path.join(packageTempDir, 'document-settings-'));
            repo = Path.join(tempDir, 'repo');
            await createRepoWithWorktree(repo, '.claude/worktrees/wt');
        });

        afterAll(async () => {
            await rm(tempDir, { recursive: true, force: true });
        });

        test.each`
            file                                | cSpell                                               | exclude  | excludedBy
            ${'README.md'}                      | ${{}}                                                | ${false} | ${[]}
            ${'.git/config'}                    | ${{}}                                                | ${true}  | ${['ignorePathPresets.git']}
            ${'.git/COMMIT_EDITMSG'}            | ${{}}                                                | ${false} | ${[]}
            ${'.claude/worktrees/wt/README.md'} | ${{}}                                                | ${true}  | ${['ignorePathPresets.nestedWorktrees']}
            ${'.claude/worktrees/wt/README.md'} | ${{ ignorePathPresets: { nestedWorktrees: false } }} | ${false} | ${[]}
            ${'.claude/worktrees/wt/.git'}      | ${{ ignorePathPresets: { nestedWorktrees: false } }} | ${true}  | ${['ignorePathPresets.git']}
            ${'.git/config'}                    | ${{ ignorePathPresets: { git: false } }}             | ${false} | ${[]}
            ${'.git/config'}                    | ${{ ignorePaths: ['config'] }}                       | ${true}  | ${['VS Code Settings', 'ignorePathPresets.git']}
        `('$file with $cSpell', async ({ file, cSpell, exclude, excludedBy }) => {
            mockGetWorkspaceFolders.mockReturnValue(Promise.resolve([{ uri: Uri.file(repo).toString(), name: 'repo' }]));
            mockGetConfiguration.mockReturnValue(Promise.resolve([cSpell, {}]));
            const docSettings = newDocumentSettings();

            const uri = Uri.file(Path.join(repo, file));
            expect((await docSettings.calcIncludeExclude(uri)).exclude).toBe(exclude);
            expect((await docSettings.calcExcludedBy(uri.toString())).map((ex) => ex.settings.name)).toEqual(excludedBy);
        });

        test('a new worktree is found after the settings are reset', async () => {
            mockGetWorkspaceFolders.mockReturnValue(Promise.resolve([{ uri: Uri.file(repo).toString(), name: 'repo' }]));
            mockGetConfiguration.mockReturnValue(Promise.resolve([{}, {}]));
            const docSettings = newDocumentSettings();
            const before = Uri.file(Path.join(repo, 'README.md'));
            const inLateWorktree = Uri.file(Path.join(repo, '.worktrees/late/README.md'));

            expect((await docSettings.calcIncludeExclude(before)).exclude).toBe(false);
            await addWorktree(repo, '.worktrees/late');
            // The folder's worktrees are read once, so the new one is not seen yet.
            expect((await docSettings.calcIncludeExclude(inLateWorktree)).exclude).toBe(false);

            await docSettings.resetSettings();
            expect((await docSettings.calcIncludeExclude(inLateWorktree)).exclude).toBe(true);
        });

        test.each`
            file                                | cSpell                                               | expected
            ${'README.md'}                      | ${{}}                                                | ${false}
            ${'.git/config'}                    | ${{}}                                                | ${true}
            ${'.git/config'}                    | ${{ ignorePathPresets: { git: false } }}             | ${true}
            ${'.git/COMMIT_EDITMSG'}            | ${{}}                                                | ${false}
            ${'.claude/worktrees/wt/README.md'} | ${{}}                                                | ${true}
            ${'.claude/worktrees/wt/README.md'} | ${{ ignorePathPresets: { nestedWorktrees: false } }} | ${true}
            ${'.claude/worktrees/wt/.git'}      | ${{}}                                                | ${true}
            ${'.claude/worktrees/README.md'}    | ${{}}                                                | ${false}
        `('isMatchedByAnyPreset $file with $cSpell is $expected', async ({ file, cSpell, expected }) => {
            mockGetWorkspaceFolders.mockReturnValue(Promise.resolve([{ uri: Uri.file(repo).toString(), name: 'repo' }]));
            mockGetConfiguration.mockReturnValue(Promise.resolve([cSpell, {}]));
            const docSettings = newDocumentSettings();
            expect(await docSettings.isMatchedByAnyPreset(Uri.file(Path.join(repo, file)).toString())).toBe(expected);
        });

        test.each`
            notebook                               | expected
            ${'a.ipynb'}                           | ${false}
            ${'.claude/worktrees/wt/a.ipynb'}      | ${true}
            ${'.claude/worktrees/wt/docs/b.ipynb'} | ${true}
        `('isMatchedByAnyPreset matches a notebook cell by its notebook: $notebook is $expected', async ({ notebook, expected }) => {
            mockGetWorkspaceFolders.mockReturnValue(Promise.resolve([{ uri: Uri.file(repo).toString(), name: 'repo' }]));
            const docSettings = newDocumentSettings();
            const cell = Uri.file(Path.join(repo, notebook)).with({ scheme: 'vscode-notebook-cell', fragment: 'cell1' });
            expect(await docSettings.isMatchedByAnyPreset(cell.toString())).toBe(expected);
        });

        test('isMatchedByAnyPreset is false for a commit message, even in a nested worktree', async () => {
            mockGetWorkspaceFolders.mockReturnValue(Promise.resolve([{ uri: Uri.file(repo).toString(), name: 'repo' }]));
            const docSettings = newDocumentSettings();
            const rootUri = Uri.file(Path.join(repo, '.claude/worktrees/wt')).toString();
            const commitMessage = Uri.from({ scheme: 'vscode-scm', path: 'scm0/input', query: `rootUri=${encodeURIComponent(rootUri)}` });
            expect(await docSettings.isMatchedByAnyPreset(commitMessage.toString())).toBe(false);
        });

        test.each`
            uri                                                                  | expected
            ${'untitled:Untitled-1'}                                             | ${false}
            ${() => Uri.file(Path.join(repo, '.claude/worktrees/wt/a.md'))}      | ${false}
            ${() => Uri.file(Path.join(repo, '.claude/worktrees/wt/.git'))}      | ${false}
            ${() => Uri.file(Path.join(repo, '.claude/worktrees/wt/docs/b.md'))} | ${false}
            ${() => Uri.file(Path.join(repo, 'packages/client/c.md'))}           | ${false}
        `('isMatchedByAnyPreset with the worktree and a package as workspace folders: $uri is $expected', async ({ uri, expected }) => {
            mockGetWorkspaceFolders.mockReturnValue(
                Promise.resolve([
                    { uri: Uri.file(Path.join(repo, '.claude/worktrees/wt')).toString(), name: 'wt' },
                    { uri: Uri.file(Path.join(repo, 'packages/client')).toString(), name: 'client' },
                ]),
            );
            const docSettings = newDocumentSettings();
            const docUri = typeof uri === 'function' ? uri().toString() : uri;
            expect(await docSettings.isMatchedByAnyPreset(docUri)).toBe(expected);
        });

        test('isMatchedByAnyPreset is false outside every workspace folder', async () => {
            mockGetWorkspaceFolders.mockReturnValue(
                Promise.resolve([{ uri: Uri.file(Path.join(repo, 'packages/client')).toString(), name: 'client' }]),
            );
            const docSettings = newDocumentSettings();
            expect(await docSettings.isMatchedByAnyPreset(Uri.file(Path.join(repo, '.claude/worktrees/wt/README.md')).toString())).toBe(
                false,
            );
        });

        test('findGitFolders lists a repository once for nested workspace folders', async () => {
            mockGetWorkspaceFolders.mockReturnValue(
                Promise.resolve([
                    { uri: Uri.file(repo).toString(), name: 'repo' },
                    { uri: Uri.file(Path.join(repo, '.claude/worktrees/wt')).toString(), name: 'wt' },
                    { uri: Uri.file(Path.join(repo, 'packages/client')).toString(), name: 'client' },
                    { uri: 'untitled:Untitled-1', name: 'untitled' },
                ]),
            );
            const docSettings = newDocumentSettings();
            const gitFolders = await docSettings.findGitFolders();
            const expected = normalizeWindowsUrl(new URL(Uri.file(Path.join(repo, '.git/')).toString()));
            expect(gitFolders.map((url) => url.href)).toEqual([expected.href]);
        });
    });

    function uf(f: string | Uri): Uri;
    function uf(f: (string | Uri)[]): Uri[];
    function uf(f: (string | Uri)[] | (string | Uri)): Uri | Uri[] {
        if (Array.isArray(f)) {
            return f.map((u) => uf(u));
        }
        return typeof f === 'string' ? Uri.file(f) : f;
    }

    function uft(f: string | Uri): string;
    function uft(f: (string | Uri)[]): string[];
    function uft(f: (string | Uri)[] | (string | Uri)): string | string[] {
        if (Array.isArray(f)) {
            return uf(f).map((u) => u.toString());
        }
        return uf(f).toString();
    }

    type UriString = string;

    interface FilterConfigFilesToMatchInheritedPathOfFileTest {
        filename: UriString;
        configs: UriString[];
        expected: UriString[];
    }

    const samplesCustomDictionaryCspell = Path.resolve(pathWorkspaceRoot, 'samples/custom-dictionary/cspell.json');

    test.each`
        filename                                    | configs                                                              | expected
        ${uft(sampleFiles.sampleClientEsLint)}      | ${uft([configFiles.clientConfig, configFiles.rootConfigYaml])}       | ${uft([configFiles.clientConfig, configFiles.rootConfigYaml])}
        ${uft(sampleFiles.sampleNodePackage)}       | ${uft([configFiles.clientConfig, configFiles.rootConfigJson])}       | ${uft([configFiles.rootConfigJson])}
        ${uft(sampleFiles.sampleSamplesReadme)}     | ${uft([samplesCustomDictionaryCspell])}                              | ${uft([samplesCustomDictionaryCspell])}
        ${uft(sampleFiles.sampleClientReadme)}      | ${uft([configFiles.clientConfigVSCode, configFiles.rootConfigJson])} | ${uft([configFiles.clientConfigVSCode, configFiles.rootConfigJson])}
        ${uft(configFiles.clientConfigVSCode)}      | ${uft([configFiles.clientConfigVSCode, configFiles.rootConfigJson])} | ${uft([configFiles.clientConfigVSCode, configFiles.rootConfigJson])}
        ${uft(sampleFiles.sampleServerPackageLock)} | ${uft([configFiles.serverConfigVSCode, configFiles.rootConfigJson])} | ${uft([configFiles.serverConfigVSCode, configFiles.rootConfigJson])}
        ${uft(sampleFiles.sampleServerPackageLock)} | ${uft([configFiles.rootConfigVSCode, configFiles.clientConfig])}     | ${uft([configFiles.rootConfigVSCode])}
    `(
        'filterConfigFilesToMatchInheritedPathOfFile against $filename $configs',
        async ({ filename, configs, expected }: FilterConfigFilesToMatchInheritedPathOfFileTest) => {
            const mockFolders: WorkspaceFolder[] = [];
            mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
            mockGetConfiguration.mockReturnValue(Promise.resolve([{}, {}]));
            const configUris = configs.map((u) => Uri.parse(u));
            const result = debugExports.filterConfigFilesToMatchInheritedPathOfFile(configUris, Uri.parse(filename));
            expect(result.map((f) => f.toString().toLowerCase())).toEqual(expected.map((u) => u.toLowerCase()));
        },
    );

    interface FindCSpellConfigurationFilesForUriTest {
        filename: string;
        expected: (string | Uri)[];
    }

    test.each`
        filename                               | expected
        ${sampleFiles.sampleClientEsLint}      | ${[configFiles.clientConfig, configFiles.rootConfigYaml]}
        ${sampleFiles.sampleNodePackage}       | ${[configFiles.rootConfigJson, configFiles.rootConfigYaml]}
        ${sampleFiles.sampleSamplesReadme}     | ${[Path.resolve(pathWorkspaceRoot, 'samples/custom-dictionary/cspell.json')]}
        ${sampleFiles.sampleClientReadme}      | ${[configFiles.clientConfig, configFiles.rootConfigYaml]}
        ${sampleFiles.sampleServerPackageLock} | ${[configFiles.serverConfig, configFiles.rootConfigYaml]}
    `('findCSpellConfigurationFilesForUri $filename', async ({ filename, expected }: FindCSpellConfigurationFilesForUriTest) => {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderClient, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([{}, {}]));
        const docSettings = newDocumentSettings(await getDefaultSettings());
        const uri = Uri.file(Path.resolve(pathWorkspaceRoot, filename)).toString();
        const result = await docSettings.findCSpellConfigurationFilesForUri(uri);
        // Note: toLowerCase is needed because on MacOS and Windows cSpell.json and cspell.json will be considered the same file.
        expect(result.map((f) => f.toString().toLowerCase())).toEqual(expected.map((u) => filePathToUri(u).toString().toLowerCase()));
    });

    function rPathWsRoot(...paths: string[]) {
        return Path.resolve(pathWorkspaceRoot, ...paths);
    }

    test.each`
        filename                               | expected
        ${sampleFiles.sampleClientEsLint}      | ${[configFiles.clientConfig, configFiles.rootConfigYaml]}
        ${sampleFiles.sampleNodePackage}       | ${[configFiles.rootConfigJson, configFiles.rootConfigYaml]}
        ${sampleFiles.sampleSamplesReadme}     | ${[rPathWsRoot('samples/custom-dictionary/cspell.json')]}
        ${sampleFiles.sampleClientReadme}      | ${[configFiles.clientConfig, configFiles.rootConfigYaml]}
        ${sampleFiles.sampleServerPackageLock} | ${[configFiles.serverConfig, configFiles.rootConfigYaml]}
    `('findCSpellConfigurationFilesForUri no folders $filename', async ({ filename, expected }: FindCSpellConfigurationFilesForUriTest) => {
        const mockFolders: WorkspaceFolder[] = [];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([{}, {}]));
        const docSettings = newDocumentSettings(await getDefaultSettings());
        const uri = Uri.file(Path.resolve(pathWorkspaceRoot, filename)).toString();
        const result = await docSettings.findCSpellConfigurationFilesForUri(uri);
        // Note: toLowerCase is needed because on MacOS and Windows cSpell.json and cspell.json will be considered the same file.
        expect(result.map((f) => f.toString().toLowerCase())).toEqual(expected.map((u) => filePathToUri(u).toString().toLowerCase()));
    });

    function newDocumentSettings(defaultSettings: CSpellUserAndExtensionSettings = {}) {
        const connection = createMockConnection();
        const mockWorkspaceGetConfiguration = vi.mocked(connection.workspace.getConfiguration);
        mockWorkspaceGetConfiguration.mockImplementation(implGetConfiguration);
        return new DocumentSettings(connection, createMockServerSideApi(), defaultSettings);
    }

    function implGetConfiguration(): Promise<any>;
    function implGetConfiguration(section: string): Promise<any>;
    function implGetConfiguration(section: ConfigurationItem): Promise<any>;
    function implGetConfiguration(section: ConfigurationItem[]): Promise<any[]>;
    function implGetConfiguration(section?: string | ConfigurationItem | ConfigurationItem[]): Promise<any> {
        const sec =
            typeof section == 'string' ? section : !section ? undefined : Array.isArray(section) ? section[0].section : section.section;
        if (sec === 'cSpell.trustedWorkspace') {
            return Promise.resolve(true);
        }

        return Promise.resolve(undefined);
    }
});

describe('Validate RegExp corrections', () => {
    test('fixRegEx', async () => {
        const defaultSettings = await cspell.getDefaultSettings();
        const patterns = defaultSettings.patterns;

        // Make sure it doesn't change the defaults.
        expect(patterns?.map((p) => p.pattern).map(debugExports.fixRegEx)).toEqual(patterns?.map((p) => p.pattern));
        const sampleRegEx: Pattern[] = ['/#.*/', '/"""(.*?\\n?)+?"""/g', "/'''(.*?\\n?)+?'''/g", 'strings'];
        const expectedRegEx: Pattern[] = ['/#.*/', '/(""")[^\\1]*?\\1/g', "/(''')[^\\1]*?\\1/g", 'strings'];
        expect(sampleRegEx.map(debugExports.fixRegEx)).toEqual(expectedRegEx);
    });

    test('fixPattern', async () => {
        const defaultSettings = await cspell.getDefaultSettings();
        // Make sure it doesn't change the defaults.
        expect(defaultSettings.patterns?.map(debugExports.fixPattern)).toEqual(defaultSettings.patterns);
    });

    test('fixPattern', async () => {
        const defaultSettings = await cspell.getDefaultSettings();
        // Make sure it doesn't change the defaults.
        expect(correctBadSettings(defaultSettings)).toEqual(defaultSettings);

        const settings: CSpellUserAndExtensionSettings = {
            patterns: [
                {
                    name: 'strings',
                    pattern: '/"""(.*?\\n?)+?"""/g',
                },
            ],
        };
        const expectedSettings: CSpellUserAndExtensionSettings = {
            patterns: [
                {
                    name: 'strings',
                    pattern: '/(""")[^\\1]*?\\1/g',
                },
            ],
        };
        expect(correctBadSettings(settings)).toEqual(expectedSettings);
        expect(correctBadSettings(settings)).not.toEqual(settings);
    });
});

describe('findPackageJSON', () => {
    const { findPackageJSON } = __testing__;

    beforeEach(() => {
        mockFindPackageJSON.mockReset();
    });

    test('returns a URL when the package is found', () => {
        const pkgJsonPath = '/home/project/node_modules/some-pkg/package.json';
        mockFindPackageJSON.mockReturnValue(pkgJsonPath);
        const url = new URL('file:///home/project/src/test.ts');
        const result = findPackageJSON('some-pkg', url);
        expect(result).toBeInstanceOf(URL);
        expect(result?.href).toBe(pathToFileURL(pkgJsonPath).href);
    });

    test('returns undefined when the package is not found (throws)', () => {
        mockFindPackageJSON.mockImplementation(() => {
            const err = Object.assign(new Error('Package not found'), { code: 'ERR_MODULE_NOT_FOUND' });
            throw err;
        });
        const url = new URL('file:///home/project/src/test.ts');
        const result = findPackageJSON('nonexistent-pkg', url);
        expect(result).toBeUndefined();
    });

    test('returns undefined when nodeModule.findPackageJSON returns a falsy value', () => {
        mockFindPackageJSON.mockReturnValue(undefined);
        const url = new URL('file:///home/project/src/test.ts');
        const result = findPackageJSON('some-pkg', url);
        expect(result).toBeUndefined();
    });
});

describe('useLocallyInstalledCSpellDictionaries resolution', () => {
    // Pathname strings used to simulate the different installation scenarios
    const bundledDictsPackageJsonPath = pathToFileURL(
        Path.resolve(pathWorkspaceRoot, 'node_modules/@cspell/cspell-bundled-dicts/package.json'),
    ).pathname;
    const cspellPackageJsonPath = pathToFileURL(Path.resolve(pathWorkspaceRoot, 'node_modules/cspell/package.json')).pathname;

    beforeEach(() => {
        mockGetWorkspaceFolders.mockReset();
        mockFindPackageJSON.mockReset();
    });

    function implLocalGetConfiguration(section?: string | ConfigurationItem | ConfigurationItem[]): Promise<any> {
        let sec: string | undefined;
        if (typeof section === 'string') {
            sec = section;
        } else if (Array.isArray(section)) {
            sec = section[0]?.section;
        } else {
            sec = section?.section;
        }
        if (sec === 'cSpell.trustedWorkspace') {
            return Promise.resolve(true);
        }
        return Promise.resolve(undefined);
    }

    function newDocumentSettingsLocal(defaultSettings: CSpellUserAndExtensionSettings = {}) {
        const connection = createMockConnection();
        const mockWorkspaceGetConfiguration = vi.mocked(connection.workspace.getConfiguration);
        mockWorkspaceGetConfiguration.mockImplementation(implLocalGetConfiguration);
        return new DocumentSettings(connection, createMockServerSideApi(), defaultSettings);
    }

    async function getSettingsWithLocalDicts(useLocallyInstalledCSpellDictionaries: boolean | undefined) {
        const mockFolders: WorkspaceFolder[] = [workspaceFolderRoot, workspaceFolderServer];
        mockGetWorkspaceFolders.mockReturnValue(Promise.resolve(mockFolders));
        mockGetConfiguration.mockReturnValue(Promise.resolve([{ mergeCSpellSettings: true, useLocallyInstalledCSpellDictionaries }, {}]));
        const docSettings = newDocumentSettingsLocal();
        return docSettings.getSettings({ uri: Uri.file(Path.join(pathWorkspaceServer, 'src/test.ts')).toString() });
    }

    test('(a) loads bundled dicts when @cspell/cspell-bundled-dicts is present in workspace', async () => {
        // Simulate: @cspell/cspell-bundled-dicts found directly in node_modules
        mockFindPackageJSON.mockReturnValue(bundledDictsPackageJsonPath);

        const settings = await getSettingsWithLocalDicts(true);

        // findPackageJSON should have been called for @cspell/cspell-bundled-dicts
        expect(mockFindPackageJSON).toHaveBeenCalledWith('@cspell/cspell-bundled-dicts', expect.any(URL));
        // Bundled dictionaries should be loaded (there are many of them, e.g. en_us, bash, etc.)
        const dictNames = settings.dictionaryDefinitions?.map((d) => d.name) ?? [];
        expect(dictNames).toContain('en_us');
    });

    test('(b) loads bundled dicts when only available via cspell dependencies', async () => {
        // Simulate: @cspell/cspell-bundled-dicts not directly in workspace, but cspell is
        mockFindPackageJSON
            .mockImplementationOnce(() => {
                throw Object.assign(new Error('not found'), { code: 'ERR_MODULE_NOT_FOUND' });
            })
            .mockReturnValue(cspellPackageJsonPath);

        const settings = await getSettingsWithLocalDicts(true);

        // Both packages should have been searched
        expect(mockFindPackageJSON).toHaveBeenCalledWith('@cspell/cspell-bundled-dicts', expect.any(URL));
        expect(mockFindPackageJSON).toHaveBeenCalledWith('cspell', expect.any(URL));
        // Bundled dictionaries should still be loaded via cspell's location
        const dictNames = settings.dictionaryDefinitions?.map((d) => d.name) ?? [];
        expect(dictNames).toContain('en_us');
    });

    test('(c) does not add import when neither package is installed', async () => {
        // Simulate: neither package is found
        mockFindPackageJSON.mockImplementation(() => {
            throw Object.assign(new Error('not found'), { code: 'ERR_MODULE_NOT_FOUND' });
        });

        const settings = await getSettingsWithLocalDicts(true);

        expect(mockFindPackageJSON).toHaveBeenCalledWith('@cspell/cspell-bundled-dicts', expect.any(URL));
        expect(mockFindPackageJSON).toHaveBeenCalledWith('cspell', expect.any(URL));
        // Without bundled dicts, en_us should not be in dictionary definitions
        const dictNames = settings.dictionaryDefinitions?.map((d) => d.name) ?? [];
        expect(dictNames).not.toContain('en_us');
    });

    test('does not search for packages when useLocallyInstalledCSpellDictionaries is false', async () => {
        const settings = await getSettingsWithLocalDicts(false);

        expect(mockFindPackageJSON).not.toHaveBeenCalled();
        // Settings should still be valid
        expect(settings).toBeDefined();
    });

    test('does not search for packages when useLocallyInstalledCSpellDictionaries is undefined', async () => {
        const settings = await getSettingsWithLocalDicts(undefined);

        expect(mockFindPackageJSON).not.toHaveBeenCalled();
        expect(settings).toBeDefined();
    });
});

function filePathToUri(file: string | Uri): Uri {
    return typeof file == 'string' ? Uri.file(file) : file;
}

function shortPathName(file: string | Uri): string {
    const uri = filePathToUri(file);
    const parts = uri.toString().split('/');
    return parts.slice(-2).join('/');
}

function createMockConnection(): Connection {
    const jest = vi;

    return {
        listen: jest.fn(),
        onInitialize: jest.fn(),
        onInitialized: jest.fn(),
        onDidChangeConfiguration: jest.fn(),
        onDidChangeWatchedFiles: jest.fn(),
        onShutdown: jest.fn(),
        sendNotification: jest.fn() as unknown as Connection['sendNotification'],
        sendRequest: jest.fn() as unknown as Connection['sendRequest'],
        onRequest: jest.fn() as unknown as Connection['onRequest'],
        onNotification: jest.fn() as unknown as Connection['onNotification'],
        dispose: jest.fn(),
        window: {
            connection: {} as Connection,
            initialize: jest.fn(),
            fillServerCapabilities: jest.fn(),
            showErrorMessage: jest.fn(),
            showInformationMessage: jest.fn(),
            showWarningMessage: jest.fn(),
            attachWorkDoneProgress: jest.fn(),
            createWorkDoneProgress: jest.fn(),
            showDocument: jest.fn(),
        },
        workspace: {
            getConfiguration: jest.fn(),
        } as unknown as Connection['workspace'],
    } as unknown as Connection;
}

// cspell:ignore EDITMSG
