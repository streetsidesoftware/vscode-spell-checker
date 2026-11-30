import type { CSpellSettings, GlobDef } from '@cspell/cspell-types';
import type { GlobPatternNormalized } from 'cspell-glob';
import { GlobMatcher } from 'cspell-glob';
import { calcIgnorePathGlobs, isIgnoredByPresets } from 'cspell-lib';
import type { URI as Uri } from 'vscode-uri';

import { toDirURL, uriToGlobPath, uriToUrl } from './urlUtil.mjs';

export interface IgnorePathPresetMatch {
    /** The preset that skips the file, such as `ignorePathPresets.git`. */
    name: string | undefined;
    glob: GlobDef;
}

/**
 * Find the enabled `ignorePathPresets` that skips a file.
 * @returns the match, or `undefined` when no preset skips the file.
 */
export type IgnorePathPresetsMatcher = (uri: Uri) => IgnorePathPresetMatch | undefined;

// cspell-lib names the presets this way in the `source` of the globs it returns.
const gitPresetName = 'ignorePathPresets.git';
const nestedWorktreesPresetName = 'ignorePathPresets.nestedWorktrees';

/**
 * Load the globs of every preset for a folder, whatever the settings enable.
 *
 * The nested worktrees are read from the repository's records, so the result is worth keeping per folder.
 *
 * @param rootUri - the folder the presets apply to.
 */
export function loadIgnorePathPresetGlobs(rootUri: string): Promise<GlobDef[]> {
    return calcIgnorePathGlobs({}, toDirURL(uriToUrl(rootUri)));
}

/**
 * Create a check for files inside the folder's nested worktrees, whatever the settings enable.
 *
 * @param rootUri - the folder the presets apply to.
 * @param presetGlobs - the folder's globs from {@link loadIgnorePathPresetGlobs}.
 */
export function createNestedWorktreeMatcher(rootUri: string, presetGlobs: GlobDef[]): (uri: Uri) => boolean {
    const root = toDirURL(uriToUrl(rootUri));
    const globs = presetGlobs.filter((glob) => glob.source === nestedWorktreesPresetName);
    if (!globs.length) return () => false;
    const matcher = new GlobMatcher(globs, root.href);
    return (uri) => matcher.match(uriToGlobPath(uri));
}

/**
 * Create a matcher for the enabled `ignorePathPresets`.
 *
 * @param settings - the settings with `ignorePathPresets`.
 * @param rootUri - the folder the presets apply to. Files outside it are never skipped.
 * @param presetGlobs - the folder's globs from {@link loadIgnorePathPresetGlobs}.
 */
export function createIgnorePathPresetsMatcher(
    settings: CSpellSettings,
    rootUri: string,
    presetGlobs: GlobDef[],
): IgnorePathPresetsMatcher {
    const root = toDirURL(uriToUrl(rootUri));
    const presets = settings.ignorePathPresets;
    const disabled: Set<string> = new Set();
    if (presets?.git === false) disabled.add(gitPresetName);
    if (presets?.nestedWorktrees === false) disabled.add(nestedWorktreesPresetName);
    const globs = presetGlobs.filter((glob) => !glob.source || !disabled.has(glob.source));
    const matcher = new GlobMatcher(globs, root.href);

    return (uri) => {
        const match = matcher.matchEx(uriToGlobPath(uri));
        if (match.matched) {
            const pattern = match.pattern as GlobPatternNormalized;
            return { name: pattern.source, glob: { glob: pattern.rawGlob, root: pattern.rawRoot } };
        }
        // The globs leave out the `.git` file of a worktree or a submodule; cspell-lib checks it by name.
        if (isIgnoredByPresets(uriToUrl(uri), root, settings)) {
            return { name: gitPresetName, glob: { glob: '.git', root: root.href } };
        }
        return undefined;
    };
}
