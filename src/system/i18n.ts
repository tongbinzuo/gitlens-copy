/* eslint-disable @typescript-eslint/no-restricted-imports -- i18n.ts is not used in webviews */
import { env } from 'vscode';

/**
 * 支持的语言类型
 * Supported language types
 */
export type SupportedLanguage = 'en' | 'zh-CN';

/**
 * 语言资源接口
 * Language resource interface
 */
export interface LanguageResources {
	[key: string]: string | LanguageResources;
}

/**
 * 英文资源
 * English resources
 */
const enResources: LanguageResources = {
	common: {
		ok: 'OK',
		cancel: 'Cancel',
		yes: 'Yes',
		no: 'No',
		close: 'Close',
		confirm: 'Confirm',
		enable: 'Enable',
		disable: 'Disable',
		save: 'Save',
		loading: 'Loading...',
		error: 'Error',
		warning: 'Warning',
		info: 'Information',
		language: 'Language',
		switchLanguage: 'Switch Language',
		languageChanged: 'Language changed. Please reload the window for changes to take effect.',
		reload: 'Reload Window',
	},
	subscription: {
		proFeaturesDisabled: 'Pro features are currently disabled. Would you like to enable them?',
		authenticationRequired: 'Authentication required',
		gitkrakenRequestFailed: 'GitKraken request failed',
		upgradeToPro: 'Upgrade to Pro',
		proFeature: 'Pro feature',
		requiresPro: 'Requires GitLens Pro',
		requiresProForPrivateRepos: 'Pro feature — requires GitLens Pro for use on privately-hosted repos',
		requiresTrialOrPro: 'Pro feature — requires a trial or GitLens Pro',
	},
	features: {
		commitGraph: 'Commit Graph',
		fileHistory: 'File History',
		worktrees: 'Worktrees',
		launchpad: 'Launchpad',
		timeline: 'Timeline',
	},
	messages: {
		buildSuccess: 'Build completed successfully',
		buildFailed: 'Build failed',
		extensionLoaded: 'Extension loaded',
		dontShowAgain: "Don't Show Again",
		commitShaCopied: 'Commit SHA copied to the clipboard',
		fileMatchesWorkingTree: 'File matches the working tree',
		unableToOpenCompare: 'Unable to open compare. File has been deleted from the working tree',
		unableToOpenChangedFiles: 'Unable to open changed & close unchanged files',
		noNewRepositoriesFound: 'No new repositories found to add.',
		couldNotCreateWorkspace: 'Could not create the new workspace file. Check logs for details',
		patchAppliedWithConflicts: 'Patch applied with conflicts',
		cloudPatchUpdated: 'Cloud Patch successfully updated',
		unableToResendVerification: 'Unable to resend verification email',
		noConflictsDetected: 'No Conflicts Detected',
		conflictsDetected: 'Conflicts Detected',
		enterReferenceOrSha: 'Enter a reference or commit SHA',
		chooseBranchOrTag: 'Choose a branch or tag to show its commit history',
	},
	home: {
		noRepositoryDetected: 'No repository detected',
		toUseGitLens: 'To use GitLens, open a folder containing a git repository or clone from a URL from the Explorer.',
		openFolderOrRepository: 'Open a Folder or Repository',
		createIssue: 'creating an Issue',
		ifOpenedFolder: 'If you have opened a folder with a repository, please let us know by',
		unsafeRepository: 'Unsafe repository',
		unableToOpenRepos: 'Unable to open any repositories as Git blocked them as potentially unsafe, due to the folder(s) not being owned by the current user.',
		manageInSourceControl: 'Manage in Source Control',
		untrustedWorkspace: 'Untrusted workspace',
		unableToOpenInRestrictedMode: 'Unable to open repositories in Restricted Mode.',
		manageWorkspaceTrust: 'Manage Workspace Trust',
		welcomeToHomeView: 'Welcome to the GitLens Home View',
		welcomeDescription: 'Streamline your workflow — effortlessly track, manage, and collaborate on your branches and pull requests, all in one intuitive hub.',
		learnMore: 'Learn more',
		dismissWelcome: 'Dismiss Welcome',
		newHomeView: 'New Home View',
		switchToNewHomeView: 'Switch to the new Home View!',
		reimaginedHome: "We've reimagined GitLens' Home to be a more helpful daily workflow tool. We're continuing to refine this experience and welcome your feedback.",
		startWorkOnIssue: 'Start Work on an Issue',
		connectToSeePRs: 'Connect to see PRs and Issue here',
		createNewBranch: 'Create New Branch',
	},
	directive: {
		back: 'Back',
		cancel: 'Cancel',
		loadMore: 'Load more',
		tryAgain: 'Try again',
		refresh: 'Refresh',
		reset: 'Reset',
		signIn: 'Sign In',
		tryGitLensPro: 'Try GitLens Pro',
		tryGitLensProDetail: 'Get {days} of GitLens Pro for free — no credit card required.',
		resendEmail: 'Resend Email',
		verifyEmailRequired: 'You must verify your email before you can continue',
		upgradeToPro: 'Upgrade to Pro',
		proRequired: 'GitLens Pro is required to use this feature',
		upgradingRequired: 'Upgrading to GitLens Pro is required to use this feature',
		allBranches: 'All Branches',
		allRepositories: 'All Repositories',
	},
	quickpick: {
		noCommitsFound: 'No commits found',
		chooseRemote: 'Choose a remote',
		selectRepository: 'Select a repository',
		selectRepositoryOrWorktree: 'Select a repository or worktree',
		compare: 'Compare',
		compareWith: 'Compare {ref} with',
		workingTree: 'Working Tree',
		head: 'HEAD',
		range: 'Range {name}',
		commit: 'Commit {name}',
		noModelsFound: 'No models found',
		recommended: 'recommended',
		exitMode: 'Exit {mode} mode',
	},
	repository: {
		repository: 'Repository',
		repositories: 'Repositories',
		worktree: 'Worktree',
		worktrees: 'Worktrees',
		repositoryOrWorktree: 'Repository or Worktree',
		noRemotesFound: 'No remotes found',
		selectRepositoryTo: 'Select a {type} to {action} to',
	},
	actions: {
		createNewBranch: 'Create New Branch',
		selectExistingBranch: 'Select Existing Branch',
		selectExistingBranchDesc: 'Selects an existing branch to apply the Cloud Patch to.',
		restore: 'Restore',
		restoreDesc: 'aka checkout',
		chooseReference: 'Choose a reference (branch, tag, etc) to compare',
		chooseReferenceWith: 'Choose a reference (branch, tag, etc) to compare with',
		selectMode: 'Select a GitLens mode to enter',
		requiresApiKey: 'Requires API Key',
	},
	subscriptionMessages: {
		welcomeToGitLens: 'Welcome to GitLens',
		verifyEmailToStartTrial: 'Verify the email we just sent you to start your Pro trial.',
		continue: 'Continue',
		learnMore: 'Learn More',
		youAreNowOn: 'You are now on {name} and have full access to all GitLens Pro features.',
		welcomeToTrial: 'Welcome to your {name} Trial.',
		trialAccess: 'You now have full access to all GitLens Pro features for {days}.',
		trialIncludes: 'Your trial also includes access to the GitKraken DevEx platform, unleashing powerful Git visualization & productivity capabilities everywhere you work: IDE, desktop, browser, and terminal.',
		communityVsPro: 'Community vs. Pro',
		youAreNowOnPlan: 'You are now on {name}.',
		seeWhatsNew: "See What's New",
		trialReactivated: 'Your GitLens Pro trial has been reactivated! Experience all the new Pro features for another {days}.',
		recheck: 'Recheck',
		verifyEmailAndRecheck: "Once you have verified your email address, click 'Recheck'.",
		validatingAccount: 'Validating your account...',
		retrySignIn: 'Retry Sign In',
		unableToSignIn: 'Unable to sign in to your ({name}) account. Please try again. If this issue persists, please contact support.',
		switchOrganization: 'Switch Organization',
		chooseOrganization: 'Choose an active organization for your account',
	},
	statusBar: {
		gitLensModes: 'GitLens Modes',
		clickToSwitchModes: 'Click to Switch GitLens Modes',
		gitLensMode: 'GitLens Mode: {name}',
	},
};

/**
 * 中文资源
 * Chinese resources
 */
const zhCNResources: LanguageResources = {
	common: {
		ok: '确定',
		cancel: '取消',
		yes: '是',
		no: '否',
		close: '关闭',
		confirm: '确认',
		enable: '启用',
		disable: '禁用',
		save: '保存',
		loading: '加载中...',
		error: '错误',
		warning: '警告',
		info: '信息',
		language: '语言',
		switchLanguage: '切换语言',
		languageChanged: '语言已更改。请重新加载窗口以使更改生效。',
		reload: '重新加载窗口',
	},
	subscription: {
		proFeaturesDisabled: 'Pro 功能当前已禁用。您想要启用它们吗？',
		authenticationRequired: '需要身份验证',
		gitkrakenRequestFailed: 'GitKraken 请求失败',
		upgradeToPro: '升级到 Pro',
		proFeature: 'Pro 功能',
		requiresPro: '需要 GitLens Pro',
		requiresProForPrivateRepos: 'Pro 功能 — 在私有仓库中使用需要 GitLens Pro',
		requiresTrialOrPro: 'Pro 功能 — 需要试用版或 GitLens Pro',
	},
	features: {
		commitGraph: '提交图谱',
		fileHistory: '文件历史',
		worktrees: '工作树',
		launchpad: '启动板',
		timeline: '时间线',
	},
	messages: {
		buildSuccess: '构建成功',
		buildFailed: '构建失败',
		extensionLoaded: '扩展已加载',
		dontShowAgain: '不再显示',
		commitShaCopied: '提交 SHA 已复制到剪贴板',
		fileMatchesWorkingTree: '文件与工作树匹配',
		unableToOpenCompare: '无法打开比较。文件已从工作树中删除',
		unableToOpenChangedFiles: '无法打开已更改的文件并关闭未更改的文件',
		noNewRepositoriesFound: '未找到要添加的新仓库。',
		couldNotCreateWorkspace: '无法创建新的工作区文件。请查看日志了解详情',
		patchAppliedWithConflicts: '补丁已应用，但有冲突',
		cloudPatchUpdated: '云补丁已成功更新',
		unableToResendVerification: '无法重新发送验证邮件',
		noConflictsDetected: '未检测到冲突',
		conflictsDetected: '检测到冲突',
		enterReferenceOrSha: '输入引用或提交 SHA',
		chooseBranchOrTag: '选择分支或标签以显示其提交历史',
	},
	home: {
		noRepositoryDetected: '未检测到仓库',
		toUseGitLens: '要使用 GitLens，请打开包含 git 仓库的文件夹，或从资源管理器中的 URL 克隆。',
		openFolderOrRepository: '打开文件夹或仓库',
		createIssue: '创建 Issue',
		ifOpenedFolder: '如果您已打开包含仓库的文件夹，请通过',
		unsafeRepository: '不安全的仓库',
		unableToOpenRepos: '无法打开任何仓库，因为 Git 将它们阻止为潜在不安全，原因是文件夹不属于当前用户。',
		manageInSourceControl: '在源代码管理中管理',
		untrustedWorkspace: '不受信任的工作区',
		unableToOpenInRestrictedMode: '无法在受限模式下打开仓库。',
		manageWorkspaceTrust: '管理工作区信任',
		welcomeToHomeView: '欢迎使用 GitLens 主页视图',
		welcomeDescription: '简化您的工作流程 — 在一个直观的中心轻松跟踪、管理和协作处理您的分支和拉取请求。',
		learnMore: '了解更多',
		dismissWelcome: '关闭欢迎',
		newHomeView: '新主页视图',
		switchToNewHomeView: '切换到新的主页视图！',
		reimaginedHome: '我们重新设计了 GitLens 主页，使其成为更有用的日常工作流程工具。我们将继续完善此体验，欢迎您的反馈。',
		startWorkOnIssue: '开始处理 Issue',
		connectToSeePRs: '连接以在此处查看 PR 和 Issue',
		createNewBranch: '创建新分支',
	},
	directive: {
		back: '返回',
		cancel: '取消',
		loadMore: '加载更多',
		tryAgain: '重试',
		refresh: '刷新',
		reset: '重置',
		signIn: '登录',
		tryGitLensPro: '试用 GitLens Pro',
		tryGitLensProDetail: '免费获得 {days} 天的 GitLens Pro — 无需信用卡。',
		resendEmail: '重新发送邮件',
		verifyEmailRequired: '您必须先验证您的邮箱才能继续',
		upgradeToPro: '升级到 Pro',
		proRequired: '使用此功能需要 GitLens Pro',
		upgradingRequired: '使用此功能需要升级到 GitLens Pro',
		allBranches: '所有分支',
		allRepositories: '所有仓库',
	},
	quickpick: {
		noCommitsFound: '未找到提交',
		chooseRemote: '选择远程仓库',
		selectRepository: '选择仓库',
		selectRepositoryOrWorktree: '选择仓库或工作树',
		compare: '比较',
		compareWith: '将 {ref} 与',
		workingTree: '工作树',
		head: 'HEAD',
		range: '范围 {name}',
		commit: '提交 {name}',
		noModelsFound: '未找到模型',
		recommended: '推荐',
		exitMode: '退出 {mode} 模式',
	},
	repository: {
		repository: '仓库',
		repositories: '仓库',
		worktree: '工作树',
		worktrees: '工作树',
		repositoryOrWorktree: '仓库或工作树',
		noRemotesFound: '未找到远程仓库',
		selectRepositoryTo: '选择{type}以{action}',
	},
	actions: {
		createNewBranch: '创建新分支',
		selectExistingBranch: '选择现有分支',
		selectExistingBranchDesc: '选择现有分支以应用云补丁。',
		restore: '恢复',
		restoreDesc: '即 checkout',
		chooseReference: '选择要比较的引用（分支、标签等）',
		chooseReferenceWith: '选择要与之比较的引用（分支、标签等）',
		selectMode: '选择要进入的 GitLens 模式',
		requiresApiKey: '需要 API 密钥',
	},
	subscriptionMessages: {
		welcomeToGitLens: '欢迎使用 GitLens',
		verifyEmailToStartTrial: '请验证我们刚发送给您的邮箱，以开始您的 Pro 试用。',
		continue: '继续',
		learnMore: '了解更多',
		youAreNowOn: '您现在使用的是 {name}，可以完全访问所有 GitLens Pro 功能。',
		welcomeToTrial: '欢迎使用您的 {name} 试用版。',
		trialAccess: '您现在可以完全访问所有 GitLens Pro 功能，还有 {days}。',
		trialIncludes: '您的试用还包括访问 GitKraken DevEx 平台，在您工作的任何地方释放强大的 Git 可视化和生产力功能：IDE、桌面、浏览器和终端。',
		communityVsPro: '社区版 vs. Pro',
		youAreNowOnPlan: '您现在使用的是 {name}。',
		seeWhatsNew: '查看新功能',
		trialReactivated: '您的 GitLens Pro 试用已重新激活！再体验 {days} 所有新的 Pro 功能。',
		recheck: '重新检查',
		verifyEmailAndRecheck: '验证您的邮箱地址后，请点击"重新检查"。',
		validatingAccount: '正在验证您的账户...',
		retrySignIn: '重试登录',
		unableToSignIn: '无法登录到您的 ({name}) 账户。请重试。如果此问题持续存在，请联系支持。',
		switchOrganization: '切换组织',
		chooseOrganization: '为您的账户选择一个活动组织',
	},
	statusBar: {
		gitLensModes: 'GitLens 模式',
		clickToSwitchModes: '点击切换 GitLens 模式',
		gitLensMode: 'GitLens 模式: {name}',
	},
};

/**
 * 语言资源映射
 * Language resource mapping
 */
const resources: Record<SupportedLanguage, LanguageResources> = {
	en: enResources,
	'zh-CN': zhCNResources,
};

/**
 * 获取当前语言
 * Get current language
 */
function getCurrentLanguage(): SupportedLanguage {
	// 延迟导入 configuration 以避免循环依赖
	// Lazy import configuration to avoid circular dependencies
	// 注意：这是一个同步函数，所以不能使用 await import
	// Note: This is a synchronous function, so we can't use await import
	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const configModule = require('./-webview/configuration') as { configuration: { get: (key: string, scope?: any, defaultValue?: any) => any } };
		const configLang = configModule.configuration.get('language', undefined, 'auto') as string | undefined;

		// 如果配置为 'auto'，使用系统语言
		if (configLang === 'auto' || configLang == null) {
			const systemLang = env.language.toLowerCase();
			if (systemLang.startsWith('zh')) {
				return 'zh-CN';
			}
			return 'en';
		}

		// 处理各种中文变体
		if (configLang === 'zh-CN' || configLang === 'zh_CN' || configLang === 'zh' || configLang === 'zh-Hans') {
			return 'zh-CN';
		}

		// 英文
		if (configLang === 'en' || configLang === 'en-US' || configLang === 'en_US') {
			return 'en';
		}
	} catch {
		// 如果无法读取配置，使用系统语言
	}

	// 使用系统语言作为后备
	const systemLang = env.language.toLowerCase();
	if (systemLang.startsWith('zh')) {
		return 'zh-CN';
	}

	// 默认返回英文
	return 'en';
}

/**
 * 获取嵌套的资源值
 * Get nested resource value
 */
function getNestedValue(obj: LanguageResources, path: string): string | undefined {
	const keys = path.split('.');
	let current: any = obj;

	for (const key of keys) {
		if (current == null || typeof current !== 'object') {
			return undefined;
		}
		current = current[key];
	}

	return typeof current === 'string' ? current : undefined;
}

/**
 * 国际化类
 * Internationalization class
 */
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- Static utility class pattern
export class I18n {
	private static _currentLanguage: SupportedLanguage = getCurrentLanguage();

	/**
	 * 获取当前语言
	 * Get current language
	 */
	static get currentLanguage(): SupportedLanguage {
		return this._currentLanguage;
	}

	/**
	 * 设置语言
	 * Set language
	 */
	static setLanguage(language: SupportedLanguage): void {
		this._currentLanguage = language;
	}

	/**
	 * 翻译文本
	 * Translate text
	 * @param key 翻译键，支持点号分隔的嵌套路径，如 'common.ok' 或 'subscription.proFeaturesDisabled'
	 * @param defaultValue 默认值（如果找不到翻译）
	 */
	static t(key: string, defaultValue?: string): string {
		const lang = this._currentLanguage;
		const resource = resources[lang];

		if (resource == null) {
			return defaultValue ?? key;
		}

		const value = getNestedValue(resource, key);
		if (value != null) {
			return value;
		}

		// 如果当前语言找不到，尝试使用英文作为后备
		if (lang !== 'en') {
			const enValue = getNestedValue(resources.en, key);
			if (enValue != null) {
				return enValue;
			}
		}

		return defaultValue ?? key;
	}

	/**
	 * 格式化翻译文本（支持占位符）
	 * Format translated text (supports placeholders)
	 * @param key 翻译键
	 * @param params 参数对象，如 { name: 'GitLens' }
	 */
	static format(key: string, params: Record<string, string | number> = {}, defaultValue?: string): string {
		let text = this.t(key, defaultValue);

		// 替换占位符 {name} 或 {{name}}
		for (const [paramKey, paramValue] of Object.entries(params)) {
			const placeholder = new RegExp(`\\{\\{?${paramKey}\\}?\\}`, 'g');
			text = text.replace(placeholder, String(paramValue));
		}

		return text;
	}

	/**
	 * 重新加载语言（当配置改变时调用）
	 * Reload language (called when configuration changes)
	 */
	static reload(): void {
		this._currentLanguage = getCurrentLanguage();
	}

	/**
	 * 初始化（在扩展启动时调用）
	 * Initialize (called when extension starts)
	 */
	static initialize(): void {
		this._currentLanguage = getCurrentLanguage();
	}
}

/**
 * 翻译函数（便捷方法）
 * Translation function (convenience method)
 */
export function t(key: string, defaultValue?: string): string {
	return I18n.t(key, defaultValue);
}

/**
 * 格式化翻译函数（便捷方法）
 * Format translation function (convenience method)
 */
export function tf(key: string, params?: Record<string, string | number>, defaultValue?: string): string {
	return I18n.format(key, params, defaultValue);
}

