import { isDefined } from '@internal/common-utils';
import type { CSpellUserAndExtensionSettings } from 'code-spell-checker-server/lib';
import { configDefaults, ConfigFields } from 'code-spell-checker-server/lib';
import { createDisposableList } from 'utils-disposables';
import type { Disposable, QuickPickItem } from 'vscode';
import * as vscode from 'vscode';

import type { GetConfigurationForDocumentResult } from './client/index.mts';
import { generateOpenSettingsCommand, knownCommands } from './commands.mjs';
import { extensionId } from './constants.ts';
import { getClient } from './di.mjs';
import { updateEnabledFileTypeForResource, updateEnabledSchemesResource } from './settings/settings.mjs';
import { handleErrors, logErrors } from './util/errors.js';

const debug = false;
const consoleLog = debug ? console.log : () => undefined;

export interface ActionsMenuOptions {
    areIssuesVisible: () => boolean;
}

export function registerActionsMenu(options: ActionsMenuOptions): Disposable {
    const dList = createDisposableList();
    dList.push(vscode.commands.registerCommand('cspell.showActionsMenu', () => actionMenu(options)));
    return dList;
}

type Action = () => Promise<void>;

interface ActionMenuItem extends QuickPickItem {
    /**
     * This was conflicting with QuickPickItem we can add it back later.
     * See: https://github.com/microsoft/vscode/blob/322d4efe0fefe31adff4c7deddda06035ba2d8d1/src/vscode-dts/vscode.d.ts#L1950
     *
     * Related to: https://github.com/microsoft/vscode/pull/271598
     */
    _resourceUri?: vscode.Uri;
    action?: Action | undefined;
}

async function actionMenu(options: ActionsMenuOptions) {
    const document = vscode.window.activeTextEditor?.document;
    return ActionMenuBuilder.actionMenu(document, options);
}

type AllowedMenuItems = Exclude<CSpellUserAndExtensionSettings['menuItemsOnSpellCheckerActionMenu'], undefined>;

class ActionMenuBuilder {
    #document: vscode.TextDocument | undefined;
    #options: ActionsMenuOptions;
    #docConfig: GetConfigurationForDocumentResult<never> | undefined;
    #allowedMenuItems: AllowedMenuItems;

    constructor(
        document: vscode.TextDocument | undefined,
        options: ActionsMenuOptions,
        docConfig: GetConfigurationForDocumentResult<never> | undefined,
    ) {
        this.#document = document;
        this.#options = options;
        this.#docConfig = docConfig;
        this.#allowedMenuItems =
            vscode.workspace.getConfiguration(extensionId, document?.uri).get(ConfigFields.menuItemsOnSpellCheckerActionMenu) ??
            configDefaults.menuItemsOnSpellCheckerActionMenu;
    }

    build(): Promise<void> {
        const document = this.#document;
        const options = this.#options;
        const docConfig = this.#docConfig;

        const items: QuickPickItem[] = [
            this.#allowedItemCommand(this.#allowedMenuItems?.openFileInfoView, {
                title: '$(file) Show File Info...',
                command: knownCommands['cSpell.openFileInfoView'],
            }),
            this.#itemDocFileType(document?.uri, docConfig?.languageId, docConfig?.languageIdEnabled),
            this.#itemDocScheme(document?.uri, docConfig?.schemeIsAllowed),
            ...this.#itemsConfigFiles(docConfig?.configFiles.map((uri) => vscode.Uri.parse(uri))),
            itemSeparator(),
            this.#itemIssuesShowHide(options),
            // itemDictionaries(),
            this.#allowedItemCommand(this.#allowedMenuItems.openSpellCheckerConsole, {
                title: '$(console) Open Spell Checker REPL Console.',
                command: knownCommands['cSpell.createCSpellTerminal'],
            }),
            this.#allowedItemCommand(this.#allowedMenuItems.openIssuesPanel, {
                title: '$(issues) Open Spelling Issues Panel.',
                command: 'cSpell.openIssuesPanel',
            }),
            itemSeparator(),
            this.#allowedItemCommand(this.#allowedMenuItems.editKeyboardShortcuts, {
                title: '$(keyboard) Edit Keyboard Shortcuts...',
                command: 'workbench.action.openGlobalKeybindings',
                arguments: ['Spell:'],
            }),
            this.#allowedItemCommand(this.#allowedMenuItems.editSpellCheckerSettings, {
                title: '$(gear) Edit Settings...',
                ...generateOpenSettingsCommand(),
            }),
        ].filter(isDefined);

        if (items.length <= 2) {
            items.length = 0;
            items.push(this.#itemNoActionsAvailable());
        }

        return logErrors(quickPickMenu({ items, title: 'Spell Checker Actions Menu' }), 'Actions Menu');
    }

    static async actionMenu(document: vscode.TextDocument | undefined, options: ActionsMenuOptions): Promise<void> {
        const isEnabledForDoc = await handleErrors(
            document ? getClient().getConfigurationForDocument(document, {}) : Promise.resolve(undefined),
            'actionMenu',
        );

        return new ActionMenuBuilder(document, options, isEnabledForDoc).build();
    }

    #itemCommand(command: vscode.Command, description?: string) {
        return new CommandMenuItem(command, description);
    }

    #allowedItemCommand(allowed: boolean | undefined, command: vscode.Command, description?: string): CommandMenuItem | undefined {
        return allowed ? this.#itemCommand(command, description) : undefined;
    }

    #itemIssuesShowHide(options: Pick<ActionsMenuOptions, 'areIssuesVisible'>) {
        const visible = options.areIssuesVisible();
        if (visible && !this.#allowedMenuItems.hideIssues) return undefined;
        if (!visible && !this.#allowedMenuItems.showIssues) return undefined;
        return visible
            ? this.#allowedItemCommand(this.#allowedMenuItems.hideIssues, {
                  title: '$(eye-closed) Hide Spelling Issues',
                  command: 'cSpell.hide',
              })
            : this.#allowedItemCommand(this.#allowedMenuItems.showIssues, { title: '$(eye) Show Spelling Issues', command: 'cSpell.show' });
    }

    #itemDocFileType(uri: vscode.Uri | undefined, fileType: string | undefined, enabled: boolean | undefined) {
        if (!fileType || enabled === undefined) return undefined;
        if (enabled && !this.#allowedMenuItems?.disableFileType) return undefined;
        if (!enabled && !this.#allowedMenuItems?.enableFileType) return undefined;
        const icon = enabled ? '$(code)' : '$(code)';
        const actionBase = () => {
            return updateEnabledFileTypeForResource({ [fileType]: !enabled }, uri);
        };
        const action = enabled
            ? actionConfirm({
                  message: `Stop spell checking ${fileType}`,
                  detail: `This will disable spell checking for the file type: ${fileType}.`,
                  onOk: actionBase,
              })
            : actionBase;
        const item = new MenuItem(`${icon} ${enabled ? 'Disable' : 'Enable'} File Type:`, fileType, action);
        item.detail = `File Type: "${fileType}" is currently ${enabled ? 'enabled' : 'disabled'}.`;
        item.buttons = [
            new CommandButtonItem(new vscode.ThemeIcon('gear'), {
                title: 'Edit Enable File Type in Settings',
                ...generateOpenSettingsCommand(ConfigFields.enabledFileTypes),
            }),
        ];
        return item;
    }

    #itemNoActionsAvailable() {
        const item = new MenuItem('$(warning) No Actions Available');
        item.detail = 'All menu items are currently disabled.';
        item.buttons = [
            new CommandButtonItem(new vscode.ThemeIcon('gear'), {
                title: 'Edit Enable File Type in Settings',
                ...generateOpenSettingsCommand(
                    ConfigFields.menuItemsOnSpellCheckerActionMenu ?? configDefaults.menuItemsOnSpellCheckerActionMenu,
                ),
            }),
        ];
        return item;
    }

    #itemDocScheme(uri: vscode.Uri | undefined, schemeAllowed: boolean | undefined) {
        if (!uri) return undefined;
        if (schemeAllowed && !this.#allowedMenuItems.excludeDocumentScheme) return undefined;
        if (!schemeAllowed && !this.#allowedMenuItems.allowDocumentScheme) return undefined;

        const item = new MenuItem(`$(code) ${schemeAllowed ? 'Exclude' : 'Allow'} Scheme:`, uri.scheme);
        item.detail = `Scheme: "${uri.scheme}" is currently ${schemeAllowed ? 'allowed' : 'excluded'}.`;
        const actionBase = () => updateEnabledSchemesResource({ [uri.scheme]: !schemeAllowed }, uri);
        item.action = schemeAllowed
            ? actionConfirm({
                  message: `Stop Spell Checking Scheme: \`${uri.scheme}\``,
                  detail: `This will disable spell checking for the files with schema: \`${uri.scheme}\`.`,
                  onOk: actionBase,
              })
            : actionBase;

        item.buttons = [
            new CommandButtonItem(new vscode.ThemeIcon('gear'), {
                title: 'Edit Enable Scheme in Settings',
                ...generateOpenSettingsCommand(ConfigFields.enabledSchemes),
            }),
        ];
        return item;
    }

    #itemsConfigFiles(configUris?: vscode.Uri[]) {
        if (!this.#allowedMenuItems.openConfigFiles) return [];
        if (!configUris?.length)
            return [new CommandMenuItem({ title: '$(new-file) Create Config...', command: knownCommands['cSpell.createCSpellConfig'] })];
        return configUris.map((uri) => {
            const item = new CommandMenuItem(
                { title: 'Open Config File:', command: 'vscode.open', arguments: [uri] },
                vscode.workspace.asRelativePath(uri),
            );
            item.iconPath = vscode.ThemeIcon.File;
            item.detail = vscode.workspace.asRelativePath(uri, true);
            item._resourceUri = uri;
            return item;
        });
    }
}

type QuickPick = vscode.QuickPick<QuickPickItem>;

interface QuickPickMenuOptions extends Partial<Pick<QuickPick, 'matchOnDescription' | 'matchOnDetail'>> {
    title: string;
    items: QuickPickItem[];
    selected?: QuickPickItem | undefined;
    enableBackButton?: boolean;
}

async function quickPickMenu(options: QuickPickMenuOptions): Promise<void> {
    options = { ...options };
    let active = true;
    while (active) {
        try {
            active = false;
            const result = await openMenu(options);
            if (result instanceof MenuItem) {
                options.selected = result;
                await result.action();
                continue;
            }
            if (typeof result === 'function') {
                await result();
                continue;
            }
            return;
        } catch (e) {
            if (e === NavigationStep.back) {
                consoleLog('Going back', options.title);
                throw NavigationStep.redraw;
            }
            if (e === NavigationStep.cancel) {
                consoleLog('Cancel', options.title);
                return;
            }
            if (e === NavigationStep.redraw) {
                consoleLog('Redraw', options.title);
                active = true;
                continue;
            }
            throw e;
        }
    }
}

async function openMenu(options: QuickPickMenuOptions): Promise<QuickPickItem | Action> {
    const instanceId = performance.now();
    const dList = createDisposableList();
    try {
        return await new Promise<QuickPickItem | Action>((resolve, reject) => {
            const quickPick = vscode.window.createQuickPick<QuickPickItem>();
            dList.push(quickPick);
            quickPick.title = options.title;
            quickPick.items = options.items;
            if (options.enableBackButton) {
                quickPick.buttons = [vscode.QuickInputButtons.Back];
            }
            if (options.selected) {
                quickPick.activeItems = [options.selected];
            }
            if (options.matchOnDescription !== undefined) quickPick.matchOnDescription = options.matchOnDescription;
            if (options.matchOnDetail !== undefined) quickPick.matchOnDetail = options.matchOnDetail;
            dList.push(
                quickPick.onDidChangeSelection((selection) => {
                    consoleLog('onDidChangeSelection', selection);
                }),
                quickPick.onDidChangeActive((active) => {
                    consoleLog('onDidChangeActive', active);
                }),
                quickPick.onDidTriggerButton((button) => {
                    consoleLog('onDidTriggerButton', button);
                    if (button === vscode.QuickInputButtons.Back) {
                        reject(NavigationStep.back);
                    }
                }),
                quickPick.onDidTriggerItemButton((e) => {
                    consoleLog('onDidTriggerItemButton', e);
                    const button = e.button;
                    if (button instanceof ActionButtonItem && button.action) {
                        resolve(button.action);
                    }
                }),
                quickPick.onDidAccept(() => {
                    consoleLog('onDidAccept', quickPick.selectedItems);
                    const item = quickPick.selectedItems[0];
                    resolve(item);
                }),
                quickPick.onDidHide(() => {
                    consoleLog(`onDidHide: ${options.title} - ${instanceId}`);
                    reject(NavigationStep.cancel);
                }),
            );
            consoleLog(`Showing menu: ${options.title} - ${instanceId}`);
            quickPick.show();
        });
    } finally {
        consoleLog(`Disposing of menu: ${options.title} - ${instanceId}`);
        dList.dispose();
    }
}

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
class NavigationStep {
    static back = new NavigationStep();
    static cancel = new NavigationStep();
    static redraw = new NavigationStep();
}

class ActionButtonItem implements vscode.QuickInputButton {
    constructor(
        public iconPath: vscode.ThemeIcon,
        public tooltip?: string | undefined,
        public action?: Action | undefined,
    ) {}
}

class CommandButtonItem extends ActionButtonItem {
    constructor(
        public override iconPath: vscode.ThemeIcon,
        public command: vscode.Command,
    ) {
        super(new vscode.ThemeIcon('gear'), command.tooltip ?? command.title, commandFn(command));
    }
}

class MenuItem implements ActionMenuItem {
    #action: Action;
    kind?: QuickPickItem['kind'] | undefined;
    detail?: string | undefined;
    picked?: boolean | undefined;
    iconPath?: QuickPickItem['iconPath'] | undefined;
    alwaysShow?: boolean | undefined;
    buttons?: readonly vscode.QuickInputButton[] | undefined;
    _resourceUri?: vscode.Uri | undefined;
    constructor(
        public label: string,
        public description?: string,
        action?: Action | undefined,
    ) {
        this.#action = action || (() => Promise.resolve(undefined));
    }

    get action() {
        return this.#action;
    }

    set action(fn: Action) {
        this.#action = fn;
    }
}

class CommandMenuItem extends MenuItem {
    constructor(
        readonly command: vscode.Command,
        public override description?: string,
    ) {
        super(command.title, description, commandFn(command));
    }
}

function itemSeparator(): QuickPickItem {
    return { label: '', kind: vscode.QuickPickItemKind.Separator };
}

// function itemDictionaries() {
//     const item = new MenuItem('$(book) Dictionaries...', undefined, () => {
//         const items: QuickPickItem[] = [
//             { label: 'Add Dictionary', description: 'Add a new dictionary.', alwaysShow: true },
//             itemSeparator(),
//         ];
//         return quickPickMenu({ items, enableBackButton: true, title: 'Dictionaries' });
//     });
//     return item;
// }

async function runCommand(command: vscode.Command) {
    await vscode.commands.executeCommand(command.command, ...(command.arguments || []));
}

function commandFn(command: vscode.Command) {
    return () => runCommand(command);
}

interface ConfirmationDialogOptions {
    message: string;
    detail?: string | undefined;
    onOk: Action;
    onCancel?: Action;
}

function actionConfirm(options: ConfirmationDialogOptions): Action {
    return () => showConfirmDialog(options);
}

async function showConfirmDialog(options: ConfirmationDialogOptions) {
    const msgOptions: vscode.MessageOptions = {
        modal: true,
    };
    if (options.detail) {
        msgOptions.detail = options.detail;
    }
    const selection = await vscode.window.showInformationMessage(options.message, msgOptions, 'OK');

    if (selection === 'OK') {
        await options.onOk();
    } else {
        await options.onCancel?.();
    }
}
