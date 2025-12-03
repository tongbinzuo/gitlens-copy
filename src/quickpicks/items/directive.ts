import type { QuickPickItem, ThemeIcon, Uri } from 'vscode';
import { proTrialLengthInDays } from '../../constants.subscription';
import { pluralize } from '../../system/string';
import { t, tf } from '../../system/i18n';

export enum Directive {
	Back,
	Cancel,
	Reset,
	LoadMore,
	Noop,
	Reload,

	SignIn,
	StartProTrial,

	RequiresVerification,
	RequiresPaidSubscription,

	RefsAllBranches,
	ReposAll,
}

export function isDirective<T>(value: Directive | T): value is Directive {
	return typeof value === 'number' && Directive[value] != null;
}

export interface DirectiveQuickPickItem extends QuickPickItem {
	directive: Directive;
	onDidSelect?: () => void | Promise<void>;
}

export function createDirectiveQuickPickItem(
	directive: Directive,
	picked?: boolean,
	options?: {
		label?: string;
		description?: string;
		detail?: string;
		buttons?: QuickPickItem['buttons'];
		iconPath?: Uri | { light: Uri; dark: Uri } | ThemeIcon;
		onDidSelect?: () => void | Promise<void>;
	},
): DirectiveQuickPickItem {
	let label = options?.label;
	let detail = options?.detail;
	let description = options?.description;
	if (label == null) {
		switch (directive) {
			case Directive.Back:
				label = t('directive.back');
				break;
			case Directive.Cancel:
				label = t('directive.cancel');
				break;
			case Directive.LoadMore:
				label = t('directive.loadMore');
				break;
			case Directive.Noop:
				label = t('directive.tryAgain');
				break;
			case Directive.Reload:
				label = t('directive.refresh');
				break;
			case Directive.Reset:
				label = t('directive.reset');
				break;

			case Directive.SignIn:
				label = t('directive.signIn');
				break;
			case Directive.StartProTrial:
				label = t('directive.tryGitLensPro');
				detail = tf('directive.tryGitLensProDetail', {
					days: pluralize('day', proTrialLengthInDays),
				});
				break;

			case Directive.RequiresVerification:
				label = t('directive.resendEmail');
				detail = t('directive.verifyEmailRequired');
				break;
			case Directive.RequiresPaidSubscription:
				label = t('directive.upgradeToPro');
				if (detail != null) {
					description ??= ` \u2014\u00a0\u00a0 ${t('directive.proRequired')}`;
				} else {
					detail = t('directive.upgradingRequired');
				}
				break;

			case Directive.RefsAllBranches:
				label = t('directive.allBranches');
				break;

			case Directive.ReposAll:
				label = t('directive.allRepositories');
				break;
		}
	}

	const item: DirectiveQuickPickItem = {
		label: label,
		description: description,
		detail: detail,
		iconPath: options?.iconPath,
		buttons: options?.buttons,
		alwaysShow: true,
		picked: picked,
		directive: directive,
		onDidSelect: options?.onDidSelect,
	};

	return item;
}

export function isDirectiveQuickPickItem(item: QuickPickItem): item is DirectiveQuickPickItem {
	return item != null && 'directive' in item;
}
