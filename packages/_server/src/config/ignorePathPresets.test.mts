import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';

import type { CSpellSettings } from '@cspell/cspell-types';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { URI as Uri } from 'vscode-uri';

import { addWorktree, createRepoWithWorktree } from '../test/gitWorktree.mjs';
import { IgnorePathPresets } from './ignorePathPresets.mjs';

const git = 'ignorePathPresets.git';
const nestedWorktrees = 'ignorePathPresets.nestedWorktrees';
const packageTempDir = path.resolve(import.meta.dirname, '../../temp');

describe('IgnorePathPresets', () => {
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
    `('createMatcher: $file with $settings is excluded by $expected', async ({ file, settings, expected }: PresetTest) => {
        expect((await matchFile(new IgnorePathPresets(), repo, file, settings))?.name).toBe(expected);
    });

    test.each`
        file                    | expected
        ${'README.md'}          | ${undefined}
        ${'.git'}               | ${git}
        ${'../../../README.md'} | ${undefined}
    `('createMatcher with a root inside the worktree: $file is excluded by $expected', async ({ file, expected }: PresetTest) => {
        const worktree = path.join(repo, '.claude/worktrees/wt');
        expect((await matchFile(new IgnorePathPresets(), worktree, file, {}))?.name).toBe(expected);
    });

    test('createMatcher names the glob that excludes the file', async () => {
        const match = await matchFile(new IgnorePathPresets(), repo, '.claude/worktrees/wt/README.md', {});
        expect(match?.glob).toEqual({ glob: '/**', root: expect.stringContaining('wt') });
    });

    test.each`
        file                                | expected
        ${'README.md'}                      | ${false}
        ${'.git/config'}                    | ${true}
        ${'.git/COMMIT_EDITMSG'}            | ${false}
        ${'.claude/worktrees/wt/README.md'} | ${true}
        ${'.claude/worktrees/wt/.git'}      | ${true}
    `('matchesAnyPreset $file is $expected', async ({ file, expected }) => {
        const presets = new IgnorePathPresets();
        expect(await presets.matchesAnyPreset(Uri.file(repo).toString(), Uri.file(path.join(repo, file)))).toBe(expected);
    });

    test('a worktree created after the globs are read is found after clear', async () => {
        const presets = new IgnorePathPresets();
        const rootUri = Uri.file(repo).toString();
        const file = Uri.file(path.join(repo, '.worktrees/late/README.md'));

        expect(await presets.matchesAnyPreset(rootUri, file)).toBe(false);
        await addWorktree(repo, '.worktrees/late');
        expect(await presets.matchesAnyPreset(rootUri, file)).toBe(false);
        presets.clear();
        expect(await presets.matchesAnyPreset(rootUri, file)).toBe(true);
    });
});

async function matchFile(presets: IgnorePathPresets, root: string, file: string, settings: CSpellSettings) {
    const uri = Uri.file(path.join(root, file));
    const matcher = await presets.createMatcher(settings, Uri.file(root).toString(), uri);
    return matcher(uri);
}

interface PresetTest {
    file: string;
    settings: CSpellSettings;
    expected: string | undefined;
}

// cspell:ignore EDITMSG
