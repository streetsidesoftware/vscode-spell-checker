import { describe, expect, test } from 'vitest';

import { VisibleDocuments } from './VisibleDocuments.mjs';

const readme = 'file:///repo/README.md';
const notebook = 'file:///repo/a.ipynb';
const cell = 'vscode-notebook-cell:/repo/a.ipynb#cell1';
const otherCell = 'vscode-notebook-cell:/repo/b.ipynb#cell1';

describe('VisibleDocuments', () => {
    test.each`
        uri          | visible               | expected
        ${readme}    | ${[]}                 | ${false}
        ${readme}    | ${[readme]}           | ${true}
        ${readme}    | ${[notebook]}         | ${false}
        ${cell}      | ${[notebook]}         | ${true}
        ${cell}      | ${[readme]}           | ${false}
        ${otherCell} | ${[readme, notebook]} | ${false}
    `('isVisible $uri with visible $visible is $expected', ({ uri, visible, expected }) => {
        const visibleDocuments = new VisibleDocuments();
        visibleDocuments.update(visible);
        expect(visibleDocuments.isVisible(uri)).toBe(expected);
    });

    test('update replaces the list', () => {
        const visibleDocuments = new VisibleDocuments();
        visibleDocuments.update([readme, notebook]);
        visibleDocuments.update([readme]);
        expect(visibleDocuments.isVisible(readme)).toBe(true);
        expect(visibleDocuments.isVisible(notebook)).toBe(false);
        expect(visibleDocuments.isVisible(cell)).toBe(false);
    });
});
