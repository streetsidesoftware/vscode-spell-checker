import type { CSpellSettings, GlobDef } from '@cspell/cspell-types';
import { createAutoLoadCache } from '@internal/common-utils/autoLoad';
import type { GlobPatternNormalized } from 'cspell-glob';
import { GlobMatcher } from 'cspell-glob';
import { calcIgnorePathGlobs, isIgnoredByPresets } from 'cspell-lib';
import type { URI as Uri } from 'vscode-uri';

import { toDirURL, uriToGlobPath, uriToUrl } from './urlUtil.mjs';

/**
 * The reason a preset excludes a file, as shown in the list of what excludes it.
 */
export interface IgnorePathPresetMatch {
    /** The name shown as the reason, such as `ignorePathPresets.git`. */
    name: string | undefined;
    glob: GlobDef;
}

/**
 * Find the enabled preset that excludes a file.
 * @returns the match, or `undefined` when no enabled preset excludes the file.
 */
export type IgnorePathPresetsMatcher = (uri: Uri) => IgnorePathPresetMatch | undefined;

/**
 * The name shown when a worktree's or a submodule's `.git` file is excluded. cspell-lib has no glob for that file,
 * so this name stands in for the `source` it gives its git globs.
 */
const gitPresetName = 'ignorePathPresets.git';

/**
 * The `ignorePathPresets` of the workspace folders.
 *
 * Finding a folder's nested worktrees reads its repository's records, so each folder's globs are read once and kept
 * until {@link clear}.
 */
export class IgnorePathPresets {
    readonly #matchers = createAutoLoadCache(async (rootUri: string) => createAnyPresetMatcher(rootUri, await loadGlobs(rootUri)));

    /**
     * Check if any preset matches a file, whatever its settings enable. It needs no settings, so it is cheap to ask
     * before they are computed.
     *
     * It doesn't match a worktree's or a submodule's `.git` file, which has no glob.
     *
     * @param rootUri - the folder the presets apply to.
     * @param uri - the file.
     */
    async matchesAnyPreset(rootUri: string, uri: Uri): Promise<boolean> {
        const matches = await this.#matchers(rootUri);
        return matches(uri);
    }

    /**
     * Create a matcher for the presets a file's settings enable.
     *
     * The settings' globs are read only for a file that some preset matches. They can't match any other file.
     *
     * @param settings - the file's settings.
     * @param rootUri - the folder the presets apply to. Files outside it are never excluded.
     * @param uri - the file.
     */
    async createMatcher(settings: CSpellSettings, rootUri: string, uri: Uri): Promise<IgnorePathPresetsMatcher> {
        const globs = (await this.matchesAnyPreset(rootUri, uri)) ? await loadGlobs(rootUri, settings) : [];
        return createIgnorePathPresetsMatcher(settings, rootUri, globs);
    }

    clear(): void {
        this.#matchers.clear();
    }
}

/**
 * @param settings - the settings with `ignorePathPresets`. Without settings, every preset is enabled.
 */
function loadGlobs(rootUri: string, settings: CSpellSettings = {}): Promise<GlobDef[]> {
    return calcIgnorePathGlobs(settings, toDirURL(uriToUrl(rootUri)));
}

function createAnyPresetMatcher(rootUri: string, globs: GlobDef[]): (uri: Uri) => boolean {
    const matcher = new GlobMatcher(globs, toDirURL(uriToUrl(rootUri)).href);
    return (uri) => matcher.match(uriToGlobPath(uri));
}

/**
 * @param globs - the globs the same settings enable.
 */
function createIgnorePathPresetsMatcher(settings: CSpellSettings, rootUri: string, globs: GlobDef[]): IgnorePathPresetsMatcher {
    const root = toDirURL(uriToUrl(rootUri));
    const matcher = new GlobMatcher(globs, root.href);

    return (uri) => {
        const match = matcher.matchEx(uriToGlobPath(uri));
        if (match.matched) {
            const pattern = match.pattern as GlobPatternNormalized;
            return { name: pattern.source, glob: { glob: pattern.rawGlob, root: pattern.rawRoot } };
        }
        if (isIgnoredByPresets(uriToUrl(uri), root, settings)) {
            return { name: gitPresetName, glob: { glob: '.git', root: root.href } };
        }
        return undefined;
    };
}
