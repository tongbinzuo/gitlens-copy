import { t } from '../system/i18n';
import type { QuickPickItem } from 'vscode';
import { window } from 'vscode';
import { GlyphChars } from '../constants';
import { configuration } from '../system/-webview/configuration';

export interface ModesQuickPickItem extends QuickPickItem {
	key: string | undefined;
}

export async function showModePicker(): Promise<ModesQuickPickItem | undefined> {
	const modes = configuration.get('modes');
	if (modes == null) return undefined;

	const modeKeys = Object.keys(modes);
	if (modeKeys.length === 0) return undefined;

	const mode = configuration.get('mode.active');

	const items = modeKeys.map(key => {
		const modeCfg = modes[key];
		const item: ModesQuickPickItem = {
			label: `${mode === key ? '$(check)\u00a0\u00a0' : '\u00a0\u00a0\u00a0\u00a0\u00a0'}${modeCfg.name} ${t('git.mode', 'mode')}`,
			description: modeCfg.description ? `\u00a0${GlyphChars.Dash}\u00a0 ${modeCfg.description}` : '',
			key: key,
		};
		return item;
	});

	if (mode && modes[mode] != null) {
		items.unshift({
			label: tf('quickpick.exitMode', { mode: modes[mode].name }),
			key: undefined,
		});
	}

	const pick = await window.showQuickPick(items, {
		placeHolder: t('quickpick.selectMode', 'select a GitLens mode to enter'),
	});

	return pick;
}
