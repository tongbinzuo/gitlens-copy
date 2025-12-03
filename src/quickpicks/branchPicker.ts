import type { Disposable, QuickPickItem } from 'vscode';
import { window } from 'vscode';
import { getBranches } from '../commands/quickCommand.steps';
import type { GitBranch } from '../git/models/branch';
import type { Repository } from '../git/models/repository';
import { t } from '../system/i18n';
import { getQuickPickIgnoreFocusOut } from '../system/-webview/vscode';
import type { BranchQuickPickItem } from './items/gitWizard';

export async function showBranchPicker(
	title: string | undefined,
	placeholder?: string,
	repository?: Repository | Repository[],
	options?: {
		filter?: (b: GitBranch) => boolean;
	},
): Promise<GitBranch | undefined> {
	if (repository == null) {
		return undefined;
	}

	const items: BranchQuickPickItem[] = await getBranches(repository, options ?? {});
	if (items.length === 0) return undefined;

	const quickpick = window.createQuickPick<BranchQuickPickItem>();
	quickpick.ignoreFocusOut = getQuickPickIgnoreFocusOut();

	const disposables: Disposable[] = [];

	try {
		const pick = await new Promise<BranchQuickPickItem | undefined>(resolve => {
			disposables.push(
				quickpick.onDidHide(() => resolve(undefined)),
				quickpick.onDidAccept(() => {
					if (quickpick.activeItems.length !== 0) {
						resolve(quickpick.activeItems[0]);
					}
				}),
			);

			quickpick.title = title;
			quickpick.placeholder = placeholder;
			quickpick.matchOnDescription = true;
			quickpick.matchOnDetail = true;
			quickpick.items = items;

			quickpick.show();
		});

		return pick?.item;
	} finally {
		quickpick.dispose();
		disposables.forEach(d => void d.dispose());
	}
}

export async function showNewBranchPicker(
	title: string | undefined,
	placeholder?: string,
	_repository?: Repository,
): Promise<string | undefined> {
	const input = window.createInputBox();
	input.ignoreFocusOut = true;

	const disposables: Disposable[] = [];

	let newBranchName: string | undefined;
	try {
		newBranchName = await new Promise<string | undefined>(resolve => {
			disposables.push(
				input.onDidHide(() => resolve(undefined)),
				input.onDidAccept(() => {
					const value = input.value.trim();
					if (value == null) {
						input.validationMessage = t('git.pleaseEnterValidBranchName', 'Please enter a valid branch name');
						return;
					}

					resolve(value);
				}),
			);

			input.title = title;
			input.placeholder = placeholder;
			input.prompt = t('git.enterNameForNewBranch', 'Enter a name for the new branch');

			input.show();
		});
	} finally {
		input.dispose();
		disposables.forEach(d => void d.dispose());
	}

	return newBranchName;
}

export async function showNewOrSelectBranchPicker(
	title: string | undefined,
	repository?: Repository,
): Promise<GitBranch | string | undefined> {
	if (repository == null) {
		return undefined;
	}

	const { t } = await import('../system/i18n');
	// TODO: needs updating
	const createNewBranch = {
		label: t('actions.createNewBranch'),
		description: t('git.createsBranchToApplyCloudPatch', 'Creates a branch to apply the Cloud Patch to. (Typing an existing branch name will use that branch.)'),
	};
	const selectExistingBranch = {
		label: t('actions.selectExistingBranch'),
		description: t('actions.selectExistingBranchDesc'),
	};

	const items: QuickPickItem[] = [createNewBranch, selectExistingBranch];

	const quickpick = window.createQuickPick<QuickPickItem>();
	quickpick.ignoreFocusOut = getQuickPickIgnoreFocusOut();

	const disposables: Disposable[] = [];

	try {
		const pick = await new Promise<QuickPickItem | undefined>(resolve => {
			disposables.push(
				quickpick.onDidHide(() => resolve(undefined)),
				quickpick.onDidAccept(() => {
					if (quickpick.activeItems.length !== 0) {
						resolve(quickpick.activeItems[0]);
					}
				}),
			);

			quickpick.title = title;
			quickpick.placeholder = t('git.chooseBranchOption', 'Choose a branch option');
			quickpick.matchOnDescription = true;
			quickpick.matchOnDetail = true;
			quickpick.items = items;

			quickpick.show();
		});

		if (pick === createNewBranch) {
			return await showNewBranchPicker(title, t('git.enterNameForNewBranch', 'Enter a name for the new branch'), repository);
		} else if (pick === selectExistingBranch) {
			return await showBranchPicker(title, t('git.chooseExistingBranch', 'Choose an existing branch'), repository);
		}

		return undefined;
	} finally {
		quickpick.dispose();
		disposables.forEach(d => void d.dispose());
	}
}
