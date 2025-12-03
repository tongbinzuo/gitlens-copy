import type { MessageItem } from 'vscode';
import { ConfigurationTarget, window } from 'vscode';
import { resetAvatarCache } from '../avatars';
import type { Container } from '../container';
import type { QuickPickItemOfT } from '../quickpicks/items/common';
import { createQuickPickSeparator } from '../quickpicks/items/common';
import { t } from '../system/i18n';
import { command } from '../system/-webview/command';
import { configuration } from '../system/-webview/configuration';
import { GlCommandBase } from './commandBase';

const resetTypes = [
	'ai',
	'ai:confirmations',
	'avatars',
	'banners',
	'integrations',
	'previews',
	'promoOptIns',
	'repositoryAccess',
	'subscription',
	'suppressedWarnings',
	'usageTracking',
	'workspace',
] as const;
type ResetType = 'all' | (typeof resetTypes)[number];

@command()
export class ResetCommand extends GlCommandBase {
	constructor(private readonly container: Container) {
		super('gitlens.reset');
	}
	async execute(): Promise<void> {
		type ResetQuickPickItem = QuickPickItemOfT<ResetType>;

		const items: ResetQuickPickItem[] = [
			{
				label: t('git.aiKeys', 'AI Keys...'),
				detail: t('git.clearsStoredAIKeys', 'Clears any locally stored AI keys'),
				item: 'ai',
			},
			{
				label: t('git.aiConfirmations', 'AI Confirmations...'),
				detail: t('git.clearsAcceptedAIConfirmations', 'Clears any accepted AI confirmations'),
				item: 'ai:confirmations',
			},
			{
				label: t('git.avatars', 'Avatars...'),
				detail: t('git.clearsAvatarCache', 'Clears the stored avatar cache'),
				item: 'avatars',
			},
			{
				label: t('git.banners', 'Banners...'),
				detail: t('git.resetsDismissedBanners', 'Resets dismissed banners/notices'),
				item: 'banners',
			},
			{
				label: t('git.integrations', 'Integrations (Authentication)...'),
				detail: t('git.clearsStoredAuthentication', 'Clears any locally stored authentication for integrations'),
				item: 'integrations',
			},
			{
				label: t('git.repositoryAccess', 'Repository Access...'),
				detail: t('git.clearsRepositoryAccessCache', 'Clears the stored repository access cache'),
				item: 'repositoryAccess',
			},
			{
				label: t('git.suppressedWarnings', 'Suppressed Warnings...'),
				detail: t('git.clearsSuppressedWarnings', 'Clears any suppressed warnings, e.g. messages with "Don\'t Show Again" options'),
				item: 'suppressedWarnings',
			},
			{
				label: t('git.usageTracking', 'Usage Tracking...'),
				detail: t('git.clearsTrackedUsage', 'Clears any locally tracked usage, typically used for first time experience'),
				item: 'usageTracking',
			},
			{
				label: t('git.workspace', 'Workspace Storage...'),
				detail: t('git.clearsWorkspaceData', 'Clears stored data associated with the current workspace'),
				item: 'workspace',
			},
			createQuickPickSeparator(),
			{
				label: t('git.everything', 'Everything...'),
				description: t('git.beVeryCareful', ' —  be very careful with this!'),
				detail: t('git.clearsAllStoredData', 'Clears ALL locally stored data; ALL GitLens state will be LOST'),
				item: 'all',
			},
		];

		if (DEBUG) {
			items.push(
				createQuickPickSeparator('DEBUG'),
				{
					label: `${t('git.resetSubscription', 'Reset Subscription')}...`,
					detail: t('git.resetsStoredSubscription', 'Resets the stored subscription'),
					item: 'subscription',
				},
				{
					label: `${t('git.resetFeaturePreviews', 'Reset Feature Previews')}...`,
					detail: t('git.resetsStoredStateForPreviews', 'Resets the stored state for feature previews'),
					item: 'previews',
				},
				{
					label: `${t('git.resetPromoOptIns', 'Promo Opt-Ins')}...`,
					detail: t('git.clearsStoredPromoOptIns', 'Clears any locally stored promo opt-ins'),
					item: 'promoOptIns',
				},
			);
		}

		// create a quick pick with options to clear all the different resets that GitLens supports
		const pick = await window.showQuickPick<ResetQuickPickItem>(items, {
			title: t('git.resetStoredData', 'Reset Stored Data'),
			placeHolder: t('git.chooseDataToReset', 'Choose which data to reset, will be prompted to confirm'),
		});

		if (pick?.item == null) return;

		const confirm: MessageItem = { title: t('git.reset', 'Reset') };
		const cancel: MessageItem = { title: t('git.cancel', 'Cancel'), isCloseAffordance: true };

		let confirmationMessage: string | undefined;
		switch (pick?.item) {
			case 'all':
				confirmationMessage = t('git.areYouSureResetEverything', 'Are you sure you want to reset EVERYTHING?');
				confirm.title = t('git.resetEverything', 'Reset Everything');
				break;
			case 'ai':
				confirmationMessage = t('git.areYouSureResetAIKeys', 'Are you sure you want to reset all of the stored AI keys?');
				confirm.title = t('git.resetAIKeys', 'Reset AI Keys');
				break;
			case 'ai:confirmations':
				confirmationMessage = t('git.areYouSureResetAIConfirmations', 'Are you sure you want to reset all AI confirmations?');
				confirm.title = t('git.resetAIConfirmations', 'Reset AI Confirmations');
				break;
			case 'avatars':
				confirmationMessage = t('git.areYouSureResetAvatars', 'Are you sure you want to reset the avatar cache?');
				confirm.title = t('git.resetAvatars', 'Reset Avatars');
				break;
			case 'banners':
				confirmationMessage = t('git.areYouSureResetBanners', 'Are you sure you want to reset all dismissed banners/notices?');
				confirm.title = t('git.resetBanners', 'Reset Banners');
				break;
			case 'integrations':
				confirmationMessage = t('git.areYouSureResetIntegrations', 'Are you sure you want to reset all of the stored integrations?');
				confirm.title = t('git.resetIntegrations', 'Reset Integrations');
				break;
			case 'previews':
				confirmationMessage = t('git.areYouSureResetFeaturePreviews', 'Are you sure you want to reset the stored state for feature previews?');
				confirm.title = t('git.resetFeaturePreviews', 'Reset Feature Previews');
				break;
			case 'promoOptIns':
				confirmationMessage = t('git.areYouSureResetPromoOptIns', 'Are you sure you want to reset all of the locally stored promo opt-ins?');
				confirm.title = t('git.resetPromoOptIns', 'Promo Opt-Ins');
				break;
			case 'repositoryAccess':
				confirmationMessage = t('git.areYouSureResetRepositoryAccess', 'Are you sure you want to reset the stored repository access cache?');
				confirm.title = t('git.resetRepositoryAccess', 'Reset Repository Access');
				break;
			case 'subscription':
				confirmationMessage = t('git.areYouSureResetSubscription', 'Are you sure you want to reset the stored subscription?');
				confirm.title = t('git.resetSubscription', 'Reset Subscription');
				break;
			case 'suppressedWarnings':
				confirmationMessage = t('git.areYouSureResetSuppressedWarnings', 'Are you sure you want to reset all suppressed warnings?');
				confirm.title = t('git.resetSuppressedWarnings', 'Reset Suppressed Warnings');
				break;
			case 'usageTracking':
				confirmationMessage = t('git.areYouSureResetUsageTracking', 'Are you sure you want to reset all locally tracked usage?');
				confirm.title = t('git.resetUsageTracking', 'Reset Usage Tracking');
				break;
			case 'workspace':
				confirmationMessage = t('git.areYouSureResetWorkspaceStorage', 'Are you sure you want to reset the stored workspace data?');
				confirm.title = t('git.resetWorkspaceStorage', 'Reset Workspace Storage');
				break;
			default: {
				const _exhaustiveCheck: never = pick.item;
				break;
			}
		}

		if (confirmationMessage != null) {
			const result = await window.showWarningMessage(
				`This is IRREVERSIBLE!\n${confirmationMessage}`,
				{ modal: true },
				confirm,
				cancel,
			);
			if (result !== confirm) return;
		}

		await this.reset(pick.item);
	}

	private async reset(reset: ResetType) {
		switch (reset) {
			case 'all':
				for (const r of resetTypes) {
					await this.reset(r);
				}

				await this.container.storage.reset();
				break;

			case 'ai':
				await this.container.ai.reset(true);
				break;

			case 'ai:confirmations':
				this.container.ai.resetConfirmations();
				break;

			case 'avatars':
				resetAvatarCache('all');
				break;

			case 'banners':
				await this.container.storage.delete('home:sections:collapsed');
				await this.container.storage.delete('home:walkthrough:dismissed');
				await this.container.storage.delete('mcp:banner:dismissed');

				// Deprecated keys
				await this.container.storage.delete('home:banners:dismissed');
				await this.container.storage.delete('home:sections:dismissed');
				break;

			case 'integrations':
				await this.container.integrations.reset();
				break;

			case 'promoOptIns':
				await this.container.storage.deleteWithPrefix('gk:promo');
				break;

			case 'repositoryAccess':
				await this.container.git.clearAllRepoVisibilityCaches();
				break;

			case 'suppressedWarnings':
				await configuration.update('advanced.messages', undefined, ConfigurationTarget.Global);
				break;

			case 'usageTracking':
				await this.container.usage.reset();
				break;

			case 'workspace':
				await this.container.storage.resetWorkspace();
				break;
			default:
				if (DEBUG) {
					switch (reset) {
						case 'subscription':
							await this.container.storage.delete('premium:subscription');
							break;
						case 'previews':
							await this.container.storage.deleteWithPrefix('plus:preview');
							break;
					}
				}
				break;
		}
	}
}
