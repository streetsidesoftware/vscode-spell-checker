import { type Uri } from 'vscode';

import { findVisibleUris } from './visibleUris.mjs';

const alwaysVisibleSchemes = new Set(['vscode-scm']);

export function createIsUriVisibleFilter(onlyVisible: boolean): (uri: Uri) => boolean {
    if (!onlyVisible) return () => true;
    const visibleUris = new Set(findVisibleUris().map((uri) => uri.toString()));
    return (uri: Uri) => visibleUris.has(uri.toString()) || alwaysVisibleSchemes.has(uri.scheme);
}
