import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';

import type { CSpellSettings } from '@cspell/cspell-types';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { URI as Uri } from 'vscode-uri';

import { addWorktree, createRepoWithWorktree } from '../test/gitWorktree.mjs';
import type { IgnorePathPresetsMatcher } from './ignorePathPresets.mjs';
import { createIgnorePathPresetsMatcher, createPresetGlobsMatcher, loadIgnorePathPresetGlobs } from './ignorePathPresets.mjs';

const git = 'ignorePathPresets.git';
const nestedWorktrees = 'ignorePathPresets.nestedWorktrees';
const packageTempDir = path.resolve(import.meta.dirname, '../../temp');

describe('createIgnorePathPresetsMatcher', () => {
    let tempDir = '';
    let repo = '';

    beforeAll(async () => {
        await mkdir(packageTempDir, { recursive: true });
        tempDir = await mkdtemp(path.join(packageTempDir, 'ignore-path-presets-'));
        repo = path.join(tempDir, 'repo');
        await createRepoWithWorktree(repo, '.claude/worktrees/wt');
    });

    afterAll(async () => {
        await rm(tempDir, { recursive: true, force: true });
    });

    test.each`
        file                                  | settings                                                         | expected
        ${'README.md'}                        | ${{}}                                                            | ${undefined}
        ${'.git/config'}                      | ${{}}                                                            | ${git}
        ${'.git/COMMIT_EDITMSG'}              | ${{}}                                                            | ${undefined}
        ${'.git/worktrees/wt/HEAD'}           | ${{}}                                                            | ${git}
        ${'.git/worktrees/wt/COMMIT_EDITMSG'} | ${{}}                                                            | ${undefined}
        ${'.claude/worktrees/wt/README.md'}   | ${{}}                                                            | ${nestedWorktrees}
        ${'.claude/worktrees/wt/.git'}        | ${{}}                                                            | ${nestedWorktrees}
        ${'.git/config'}                      | ${{ ignorePathPresets: { git: false } }}                         | ${undefined}
        ${'.claude/worktrees/wt/README.md'}   | ${{ ignorePathPresets: { git: false } }}                         | ${nestedWorktrees}
        ${'.claude/worktrees/wt/README.md'}   | ${{ ignorePathPresets: { nestedWorktrees: false } }}             | ${undefined}
        ${'.claude/worktrees/wt/.git'}        | ${{ ignorePathPresets: { nestedWorktrees: false } }}             | ${git}
        ${'.claude/worktrees/wt/.git'}        | ${{ ignorePathPresets: { git: false, nestedWorktrees: false } }} | ${undefined}
    `('$file with $settings is skipped by $expected', async ({ file, settings, expected }: PresetTest) => {
        const matcher = await matcherFor(settings, Uri.file(repo).toString());
        expect(matcher(Uri.file(path.join(repo, file)))?.name).toBe(expected);
    });

    test.each`
        file                    | expected
        ${'README.md'}          | ${undefined}
        ${'.git'}               | ${git}
        ${'../../../README.md'} | ${undefined}
    `('a root inside the worktree: $file is skipped by $expected', async ({ file, expected }: PresetTest) => {
        const worktree = path.join(repo, '.claude/worktrees/wt');
        const matcher = await matcherFor({}, Uri.file(worktree).toString());
        expect(matcher(Uri.file(path.join(worktree, file)))?.name).toBe(expected);
    });

    test('a match names the glob that skips the file', async () => {
        const matcher = await matcherFor({}, Uri.file(repo).toString());
        const match = matcher(Uri.file(path.join(repo, '.claude/worktrees/wt/README.md')));
        expect(match?.glob).toEqual({ glob: '/**', root: expect.stringContaining('wt') });
    });

    test('the globs are read once: a disabled preset is filtered out, not read again', async () => {
        const globs = await loadIgnorePathPresetGlobs(Uri.file(repo).toString());
        const file = Uri.file(path.join(repo, '.claude/worktrees/wt/README.md'));
        const enabled = createIgnorePathPresetsMatcher({}, Uri.file(repo).toString(), globs);
        const disabled = createIgnorePathPresetsMatcher(
            { ignorePathPresets: { nestedWorktrees: false } },
            Uri.file(repo).toString(),
            globs,
        );
        expect(enabled(file)?.name).toBe(nestedWorktrees);
        expect(disabled(file)).toBeUndefined();
    });

    test.each`
        file                                | expected
        ${'README.md'}                      | ${false}
        ${'.git/config'}                    | ${true}
        ${'.git/COMMIT_EDITMSG'}            | ${false}
        ${'.claude/worktrees/wt/README.md'} | ${true}
        ${'.claude/worktrees/wt/.git'}      | ${true}
    `('createPresetGlobsMatcher $file is $expected', async ({ file, expected }) => {
        const rootUri = Uri.file(repo).toString();
        const isMatched = createPresetGlobsMatcher(rootUri, await loadIgnorePathPresetGlobs(rootUri));
        expect(isMatched(Uri.file(path.join(repo, file)))).toBe(expected);
    });

    test('createPresetGlobsMatcher with no globs matches nothing', () => {
        const isMatched = createPresetGlobsMatcher(Uri.file(repo).toString(), []);
        expect(isMatched(Uri.file(path.join(repo, '.git/config')))).toBe(false);
    });

    test('a worktree created after the globs are loaded is found when they are loaded again', async () => {
        const file = Uri.file(path.join(repo, '.worktrees/late/README.md'));
        const before = await matcherFor({}, Uri.file(repo).toString());
        await addWorktree(repo, '.worktrees/late');
        const after = await matcherFor({}, Uri.file(repo).toString());
        expect(before(file)).toBeUndefined();
        expect(after(file)?.name).toBe(nestedWorktrees);
    });
});

async function matcherFor(settings: CSpellSettings, rootUri: string): Promise<IgnorePathPresetsMatcher> {
    return createIgnorePathPresetsMatcher(settings, rootUri, await loadIgnorePathPresetGlobs(rootUri));
}

interface PresetTest {
    file: string;
    settings: CSpellSettings;
    expected: string | undefined;
}

// cspell:ignore EDITMSG
