import { patchCoordinates } from '@mattbusel/throng-review/coordinates';
import type { TextDocument, Uri } from 'vscode';
import { extensions } from 'vscode';

interface GitExtension {
    getAPI(version: 1): {
        getRepository(uri: Uri): { diffWithHEAD(path: string): Promise<string> } | null;
    };
}

export function changedLines(patch: string): Set<number> {
    const lines: Set<number> = new Set();
    for (const row of patchCoordinates(patch)) {
        if (row.type === 'added') lines.add(row.newLine - 1);
    }
    return lines;
}

export async function getChangedLines(document: TextDocument): Promise<Set<number> | undefined> {
    if (document.isDirty || document.uri.scheme !== 'file') return undefined;
    try {
        const git = await extensions.getExtension<GitExtension>('vscode.git')?.activate();
        const repo = git?.getAPI(1).getRepository(document.uri);
        return repo ? changedLines(await repo.diffWithHEAD(document.uri.fsPath)) : undefined;
    } catch {
        return undefined;
    }
}
