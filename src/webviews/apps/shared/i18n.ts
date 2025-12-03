/**
 * Webview i18n utility
 * Simple i18n for webviews that reads from state
 */

export type SupportedLanguage = 'en' | 'zh-CN';

interface LanguageResources {
	[key: string]: string | LanguageResources;
}

const enResources: LanguageResources = {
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
	commitDetails: {
		openInCommitGraph: 'Open in Commit Graph',
		openScmView: 'Open SCM view',
		showCommitActions: 'Show Commit Actions',
	},
};

const zhCNResources: LanguageResources = {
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
	commitDetails: {
		openInCommitGraph: '在提交图中打开',
		openScmView: '打开 SCM 视图',
		showCommitActions: '显示提交操作',
	},
};

const resources: Record<SupportedLanguage, LanguageResources> = {
	en: enResources,
	'zh-CN': zhCNResources,
};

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

export function createI18n(language: SupportedLanguage = 'en') {
	return {
		t(key: string, defaultValue?: string): string {
			const resource = resources[language] || resources.en;
			const value = getNestedValue(resource, key);
			if (value != null) {
				return value;
			}

			// Fallback to English
			if (language !== 'en') {
				const enValue = getNestedValue(resources.en, key);
				if (enValue != null) {
					return enValue;
				}
			}

			return defaultValue ?? key;
		},
		format(key: string, params: Record<string, string | number> = {}, defaultValue?: string): string {
			let text = this.t(key, defaultValue);

			// Replace placeholders {name} or {{name}}
			for (const [paramKey, paramValue] of Object.entries(params)) {
				const placeholder = new RegExp(`\\{\\{?${paramKey}\\}?\\}`, 'g');
				text = text.replace(placeholder, String(paramValue));
			}

			return text;
		},
	};
}

