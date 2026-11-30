// @ts-check

import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import nodePlugin from 'eslint-plugin-n';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import tsEslint from 'typescript-eslint';

// mimic CommonJS variables -- not needed if using CommonJS
// import { FlatCompat } from "@eslint/eslintrc";
// const __dirname = fileURLToPath(new URL('.', import.meta.url));
// const compat = new FlatCompat({baseDirectory: __dirname, recommendedConfig: eslint.configs.recommended});

export default defineConfig(
    eslint.configs.recommended,
    nodePlugin.configs['flat/recommended'],
    ...tsEslint.configs.recommended,
    ...tsEslint.configs.strict,
    ...tsEslint.configs.stylistic,
    {
        ignores: [
            '.github/**/*.yaml',
            '.github/**/*.yml',
            '.claude/worktrees/**',
            '**/__snapshots__/**',
            '**/.vscode-test/**',
            '**/.yarn/**',
            '**/*.d.ts',
            '**/build/**',
            '**/coverage/**',
            '**/dist/**',
            '**/fixtures/**',
            '**/fixtures/**/*.js',
            '**/node_modules/**',
            '**/out/**',
            '**/temp/**',
            'design_handoff*',
            'graphify-out',
            'package-lock.json',
            'packages/*/dist/**',
            'packages/*/out/**',
            'packages/client/server/**',
            'samples/parsers/*/src',
            'website/.docusaurus/**',
            'website/**',
            'website/build/**',
            'website/node_modules/**',
        ],
    },
    {
        languageOptions: {
            parserOptions: {
                // Set explicitly: with git worktrees, one ESLint process can load several configs and can't infer it.
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },
    {
        rules: {
            // Stable in every Node version we support. The plugin flags them only because `engines` includes Node 23.
            'n/no-unsupported-features/node-builtins': ['error', { ignores: ['import.meta.dirname', 'import.meta.filename'] }],
        },
    },
    {
        plugins: {
            'simple-import-sort': simpleImportSort,
        },
        rules: {
            'simple-import-sort/imports': 'error',
            'simple-import-sort/exports': 'error',
        },
    },
    {
        files: ['**/*.{ts,cts,mts,tsx}'],
        rules: {
            // Note: you must disable the base rule as it can report incorrect errors
            'no-unused-vars': 'off',
            'no-useless-assignment': 'warn',
            '@typescript-eslint/no-empty-interface': 'off',
            '@typescript-eslint/no-empty-function': 'off',
            '@typescript-eslint/no-inferrable-types': 'off',
            '@typescript-eslint/no-non-null-assertion': 'error',
            '@typescript-eslint/prefer-literal-enum-member': 'off',
            '@typescript-eslint/consistent-generic-constructors': ['error', 'type-annotation'],
            '@typescript-eslint/consistent-type-imports': [
                'error',
                {
                    disallowTypeAnnotations: true,
                    fixStyle: 'separate-type-imports',
                    prefer: 'type-imports',
                },
            ],
            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    args: 'all',
                    argsIgnorePattern: '^_',
                    caughtErrors: 'all',
                    caughtErrorsIgnorePattern: '^_',
                    destructuredArrayIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    ignoreRestSiblings: true,
                },
            ],
            'no-restricted-syntax': [
                'error',
                {
                    selector: "ImportDeclaration[source.value='vscode'] > ImportDefaultSpecifier",
                    message: "The ESM 'vscode' module has no default export. Use `import * as vscode from 'vscode'`.",
                },
            ],
            'n/no-missing-import': [
                'off', // disabled because it is not working correctly
                {
                    tryExtensions: ['.d.ts', '.d.mts', '.d.cts', '.ts', '.cts', '.mts', '.js', '.cjs', '.mjs'],
                },
            ],
        },
    },
    {
        files: ['**/__mocks__/**', '**/*.test.*', '**/build.mjs', '**/test.*', '**/test/**', '**/tsdown.config.*'],
        rules: {
            'no-useless-assignment': 'off',
            'n/no-extraneous-require': 'off', // Mostly for __mocks__ and test files
            'n/no-extraneous-import': 'off',
            'n/no-unpublished-import': 'off',
            '@typescript-eslint/no-explicit-any': 'off', // any is allowed in tests
            '@typescript-eslint/no-useless-constructor': 'off', // useful for tests
            '@typescript-eslint/no-dynamic-delete': 'off', // useful for tests
        },
    },
    {
        files: ['**/__mocks__/**'],
        rules: {
            'n/no-extraneous-require': 'off',
            'no-undef': 'off',
        },
    },
    {
        files: ['**/*.json'],
        rules: {
            '@typescript-eslint/no-unused-expressions': 'off',
        },
    },
);
