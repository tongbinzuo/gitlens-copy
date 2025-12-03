import { window } from 'vscode';
import type { Container } from '../container';
import { I18n, type SupportedLanguage } from '../system/i18n';
import { t } from '../system/i18n';
import { configuration } from '../system/-webview/configuration';
import { command } from '../system/-webview/command';
import { executeCoreCommand } from '../system/-webview/command';
import { GlCommandBase } from './commandBase';

@command()
export class SwitchLanguageCommand extends GlCommandBase {
	constructor(private readonly container: Container) {
		super('gitlens.switchLanguage');
	}

	async execute(): Promise<void> {
		const languages = [
			{
				label: '$(globe) Auto (自动)',
				description: t('common.language'),
				value: 'auto' as const,
			},
			{
				label: '$(globe) English',
				description: 'English',
				value: 'en' as SupportedLanguage,
			},
			{
				label: '$(globe) 简体中文',
				description: 'Simplified Chinese',
				value: 'zh-CN' as SupportedLanguage,
			},
		];

		const currentValue = configuration.get<string>('language', undefined, 'auto');
		const currentIndex = languages.findIndex(l => l.value === currentValue);

		const pick = await window.showQuickPick(languages, {
			placeHolder: t('common.switchLanguage'),
			title: t('common.switchLanguage'),
			selectedItems: currentIndex >= 0 ? [languages[currentIndex]] : undefined,
		});

		if (pick == null) return;

		await configuration.update('language', pick.value);

		// 重新加载国际化
		I18n.reload();

		const reload = { title: t('common.reload', 'Reload Window') };
		const result = await window.showInformationMessage(
			t('common.languageChanged'),
			reload,
		);

		if (result === reload) {
			await executeCoreCommand('workbench.action.reloadWindow');
		}
	}
}

