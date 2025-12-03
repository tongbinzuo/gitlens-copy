import type { Source } from '../../../../constants.telemetry';
import type { Container } from '../../../../container';
import { t } from '../../../../system/i18n';

export function arePlusFeaturesEnabled(): boolean {
	// 默认返回 true，不再检测
	// Default return true, no check
	return true;
}

export function ensurePlusFeaturesEnabled(): Promise<boolean> {
	// 默认返回 true，不再检测和提示
	// Default return true, no check and prompt
	// 如果需要显示提示，可以使用国际化：
	// If you need to show a prompt, you can use i18n:
	// const message = t('subscription.proFeaturesDisabled');
	return Promise.resolve(true);
}

export function ensurePaidPlan(_container: Container, _title: string, _source: Source): Promise<boolean> {
	// 默认返回 true，不再检测付费计划
	// Default return true, no paid plan check
	return Promise.resolve(true);
}
