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

// The name cspell-lib gives the git preset, used for the `.git` file it checks by name.
const gitPresetName = 'ignorePathPresets.git';

/**
 * Load the globs of the presets the settings enable for a folder.
 *
 * The nested worktrees are read from the repository's records, so the result is worth keeping.
 *
 * @param rootUri - the folder the presets apply to.
 * @param settings - the settings with `ignorePathPresets`. With none, every preset is loaded.
 */
export function loadIgnorePathPresetGlobs(rootUri: string, settings: CSpellSettings = {}): Promise<GlobDef[]> {
    return calcIgnorePathGlobs(settings, toDirURL(uriToUrl(rootUri)));
}

/**
 * Create a check for files matched by any preset's globs, whatever the settings enable.
 *
 * @param rootUri - the folder the presets apply to.
 * @param presetGlobs - the folder's globs from {@link loadIgnorePathPresetGlobs}.
 */
export function createPresetGlobsMatcher(rootUri: string, presetGlobs: GlobDef[]): (uri: Uri) => boolean {
    const matcher = new GlobMatcher(presetGlobs, toDirURL(uriToUrl(rootUri)).href);
    return (uri) => matcher.match(uriToGlobPath(uri));
}

/**
 * Create a matcher for the enabled `ignorePathPresets`.
 *
 * @param settings - the settings with `ignorePathPresets`.
 * @param rootUri - the folder the presets apply to. Files outside it are never skipped.
 * @param presetGlobs - the globs from {@link loadIgnorePathPresetGlobs} for the same settings.
 */
export function createIgnorePathPresetsMatcher(
    settings: CSpellSettings,
    rootUri: string,
    presetGlobs: GlobDef[],
): IgnorePathPresetsMatcher {
    const root = toDirURL(uriToUrl(rootUri));
    const matcher = new GlobMatcher(presetGlobs, root.href);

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
