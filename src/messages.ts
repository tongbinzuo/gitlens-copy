import type { MessageItem } from 'vscode';
import { ConfigurationTarget, ThemeIcon, window } from 'vscode';
import type { SuppressedMessages } from './config';
import { urls } from './constants';
import type { Source } from './constants.telemetry';
import type { BlameIgnoreRevsFileError, GitCommandContext } from './git/errors';
import { BlameIgnoreRevsFileBadRevisionError, GitCommandError } from './git/errors';
import type { GitCommit } from './git/models/commit';
import { mcpExtensionRegistrationAllowed } from './plus/gk/utils/-webview/mcp.utils';
import { executeCommand, executeCoreCommand } from './system/-webview/command';
import { configuration } from './system/-webview/configuration';
import { openUrl } from './system/-webview/vscode/uris';
import { filterMap } from './system/array';
import { t, tf } from './system/i18n';
import { Logger } from './system/logger';

export function showBlameInvalidIgnoreRevsFileWarningMessage(
	ex: BlameIgnoreRevsFileError | BlameIgnoreRevsFileBadRevisionError,
): Promise<MessageItem | undefined> {
	if (ex instanceof BlameIgnoreRevsFileBadRevisionError) {
		return showMessage(
			'error',
			tf('git.unableToShowBlameInvalidRevision', { revision: ex.revision }, `Unable to show blame. Invalid revision (${ex.revision}) specified in the blame.ignoreRevsFile in your Git config.`),
			'suppressBlameInvalidIgnoreRevsFileBadRevisionWarning',
		);
	}

	return showMessage(
		'error',
		tf('git.unableToShowBlameInvalidFile', { fileName: ex.fileName }, `Unable to show blame. Invalid or missing blame.ignoreRevsFile (${ex.fileName}) specified in your Git config.`),
		'suppressBlameInvalidIgnoreRevsFileWarning',
	);
}

export function showCommitHasNoPreviousCommitWarningMessage(commit?: GitCommit): Promise<MessageItem | undefined> {
	if (commit == null) {
		return showMessage('info', 'There is no previous commit.', 'suppressCommitHasNoPreviousCommitWarning');
	}
	return showMessage(
		'info',
		`Commit ${commit.shortSha} (${commit.author.name}, ${commit.formattedDate}) has no previous commit.`,
		'suppressCommitHasNoPreviousCommitWarning',
	);
}

export function showCommitNotFoundWarningMessage(message: string): Promise<MessageItem | undefined> {
	return showMessage('warn', tf('git.commitCouldNotBeFound', { message: message }, `${message}. The commit could not be found.`), 'suppressCommitNotFoundWarning');
}

export async function showCreatePullRequestPrompt(branch: string): Promise<boolean> {
	const create = { title: t('git.createPullRequest', 'Create Pull Request...') };
	const result = await showMessage(
		'info',
		tf('git.wouldYouLikeToCreatePR', { branch: branch }, `Would you like to create a Pull Request for branch '${branch}'?`),
		'suppressCreatePullRequestPrompt',
		{ title: t('git.dontShowAgain', "Don't Show Again") },
		create,
	);
	return result === create;
}

export async function showDebugLoggingWarningMessage(): Promise<boolean> {
	const disable = { title: t('git.disableDebugLogging', 'Disable Debug Logging') };
	const result = await showMessage(
		'warn',
		t('git.gitLensDebugLoggingEnabled', 'GitLens debug logging is currently enabled. Unless you are reporting an issue, it is recommended to be disabled. Would you like to disable it?'),
		'suppressDebugLoggingWarning',
		{ title: t('git.dontShowAgain', "Don't Show Again") },
		disable,
	);

	return result === disable;
}

export async function showGenericErrorMessage(message: string): Promise<void> {
	if (Logger.enabled('error')) {
		const result = await showMessage('error', tf('git.seeOutputChannelForDetails', { message: message }, `${message}. See output channel for more details.`), undefined, null, {
			title: t('git.openOutputChannel', 'Open Output Channel'),
		});

		if (result != null) {
			Logger.showOutputChannel();
		}
	} else {
		const result = await showMessage(
			'error',
			tf('git.ifErrorPersistsEnableDebug', { message: message }, `${message}. If the error persists, please enable debug logging and try again.`),
			undefined,
			null,
			{
				title: t('git.enableDebugLogging', 'Enable Debug Logging'),
			},
		);

		if (result != null) {
			void executeCommand('gitlens.enableDebugLogging');
		}
	}
}

function escapeShellArg(arg: string): string {
	// If the argument contains spaces, quotes, or special characters, wrap it in single quotes
	// and escape any single quotes within it
	if (/[\s"'`$\\|&;<>(){}[\]!*?#~]/.test(arg)) {
		// Escape single quotes by replacing ' with '\''
		return `'${arg.replace(/'/g, "'\\''")}'`;
	}
	return arg;
}

function showGitCommandInTerminal(gitCommand: GitCommandContext, error: GitCommandError<any>): void {
	const header = tf('git.gitLensAttemptedToRunCommand', { error: error.message }, `GitLens attempted to run this Git command and it failed:\r\n${error.message}\r\n`);
	const footer = t('git.youCanRunItAgain', 'You can run it again or modify it to diagnose the issue.');
	const terminal = window.createTerminal({
		cwd: gitCommand.repoPath,
		name: 'GitLens',
		hideFromUser: false,
		iconPath: new ThemeIcon('gitlens-gitlens'),
		isTransient: true,
		message: `\x1b[1m${header}\x1b[0m\r\n\x1b[31m${error.message}\x1b[0m\r\n\x1b[3m${footer}\x1b[0m\r\n`,
	});
	const command = `git ${filterMap(gitCommand.args, a => (a != null ? escapeShellArg(a) : undefined)).join(' ')}`;
	terminal.sendText(command, false);
	terminal.show();
}

export async function showGitErrorMessage(error: Error | GitCommandError<any>, message?: string): Promise<void> {
	if (!GitCommandError.is(error)) {
		return void showGenericErrorMessage(message ?? error.message);
	}

	const { gitCommand } = error.details;
	message = message ?? error.message;
	const loggingEnabled = Logger.enabled('error');

	const openOutputChannelOrEnableLogging: MessageItem = {
		title: loggingEnabled ? t('git.openOutputChannel', 'Open Output Channel') : t('git.enableDebugLogging', 'Enable Debug Logging'),
	};
	const openInTerminalAction: MessageItem = { title: t('git.openInTerminal', 'Open in Terminal') };

	const details = loggingEnabled ? tf('git.seeOutputChannelForDetails', { message: '' }, 'See output channel for more details.').replace('{message}. ', '') : tf('git.ifErrorPersistsEnableDebug', { message: '' }, 'If the error persists, please enable debug logging and try again.').replace('{message}. ', '');
	const result = await showMessage(
		'error',
		`${message.endsWith('.') ? message : `${message}.`} ${details}`,
		undefined,
		null,
		...(gitCommand != null
			? [openInTerminalAction, openOutputChannelOrEnableLogging]
			: [openOutputChannelOrEnableLogging]),
	);

	if (result === openInTerminalAction) {
		showGitCommandInTerminal(gitCommand, error);
		return;
	}

	if (result === openOutputChannelOrEnableLogging) {
		if (loggingEnabled) {
			Logger.showOutputChannel();
		} else {
			void executeCommand('gitlens.enableDebugLogging');
		}
	}
}

export async function showBitbucketPRCommitLinksAppNotInstalledWarningMessage(revLink: string): Promise<void> {
	const allowAccess = { title: 'Allow Access' };
	const result = await showMessage(
		'warn',
		`GitLens cannot access Bitbucket PRs for commits.
		Allow access by visiting [this commit](${revLink}) on Bitbucket and click “Pull requests” under the “Apps” section on the bottom right
		or [read our docs](https://help.gitkraken.com/gitlens/gitlens-troubleshooting/#enable-showing-bitbucket-pull-request-for-a-commit) for more info.`,
		'suppressBitbucketPRCommitLinksAppNotInstalledWarning',
		{ title: "Don't Show Again" },
		allowAccess,
	);
	if (result === allowAccess) {
		void openUrl(revLink);
	}
}

export function showFileNotUnderSourceControlWarningMessage(message: string): Promise<MessageItem | undefined> {
	return showMessage(
		'warn',
		tf('git.fileNotUnderSourceControl', { message: message }, `${message}. The file is probably not under source control.`),
		'suppressFileNotUnderSourceControlWarning',
	);
}

export function showGitDisabledErrorMessage(): Promise<MessageItem | undefined> {
	return showMessage(
		'error',
		t('git.gitLensRequiresGitEnabled', 'GitLens requires Git to be enabled. Please re-enable Git — set `git.enabled` to true and reload.'),
		'suppressGitDisabledWarning',
	);
}

export function showGitInvalidConfigErrorMessage(): Promise<MessageItem | undefined> {
	return showMessage(
		'error',
		t('git.gitLensUnableToUseGit', 'GitLens is unable to use Git. Your Git configuration seems to be invalid. Please resolve any issues with your Git configuration and reload.'),
	);
}

export function showGitMissingErrorMessage(): Promise<MessageItem | undefined> {
	return showMessage(
		'error',
		"GitLens was unable to find Git. Please make sure Git is installed. Also ensure that Git is either in the PATH, or that 'git.path' is pointed to its installed location.",
		'suppressGitMissingWarning',
	);
}

export function showGitVersionUnsupportedErrorMessage(
	version: string,
	required: string,
): Promise<MessageItem | undefined> {
	return showMessage(
		'error',
		tf('git.gitLensRequiresNewerGit', { version: version, required: required }, `GitLens requires a newer version of Git (>= ${required}) than is currently installed (${version}). Please install a more recent version of Git.`),
		'suppressGitVersionWarning',
	);
}

export async function showPreReleaseExpiredErrorMessage(version: string): Promise<void> {
	const upgrade = { title: t('git.upgrade', 'Upgrade') };
	const switchToRelease = { title: t('git.switchToReleaseVersion', 'Switch to Release Version') };
	const result = await showMessage(
		'error',
		tf('git.preReleaseVersionExpired', { version: version }, `This pre-release version (${version}) of GitLens has expired. Please upgrade to a more recent pre-release, or switch to the release version.`),
		undefined,
		null,
		upgrade,
	);

	if (result === upgrade) {
		void executeCoreCommand('workbench.extensions.installExtension', 'eamodio.gitlens', {
			installPreReleaseVersion: true,
		});
	} else if (result === switchToRelease) {
		void executeCoreCommand('workbench.extensions.action.switchToRelease', 'eamodio.gitlens');
	}
}

export function showLineUncommittedWarningMessage(message: string): Promise<MessageItem | undefined> {
	return showMessage('warn', tf('git.theLineHasUncommittedChanges', { message: message }, `${message}. The line has uncommitted changes.`), 'suppressLineUncommittedWarning');
}

export function showNoRepositoryWarningMessage(message: string): Promise<MessageItem | undefined> {
	return showMessage('warn', tf('git.noRepositoryCouldBeFound', { message: message }, `${message}. No repository could be found.`), 'suppressNoRepositoryWarning');
}

export function showRebaseSwitchToTextWarningMessage(): Promise<MessageItem | undefined> {
	return showMessage(
		'warn',
		'Closing either the git-rebase-todo file or the Rebase Editor will start the rebase.',
		'suppressRebaseSwitchToTextWarning',
	);
}

export function showGkDisconnectedTooManyFailedRequestsWarningMessage(): Promise<MessageItem | undefined> {
	return showMessage(
		'error',
		t('git.requestsToGitKrakenStopped', 'Requests to GitKraken have stopped being sent for this session, because of too many failed requests.'),
		'suppressGkDisconnectedTooManyFailedRequestsWarningMessage',
		undefined,
		{
			title: t('git.ok', 'OK'),
		},
	);
}

export function showGkRequestFailed500WarningMessage(message: string): Promise<MessageItem | undefined> {
	return showMessage('error', message, 'suppressGkRequestFailed500Warning', undefined, {
		title: 'OK',
	});
}

export function showGkRequestTimedOutWarningMessage(): Promise<MessageItem | undefined> {
	return showMessage('error', t('git.gitKrakenRequestTimedOut', 'GitKraken request timed out.'), 'suppressGkRequestTimedOutWarning', undefined, {
		title: t('git.ok', 'OK'),
	});
}

export function showIntegrationDisconnectedTooManyFailedRequestsWarningMessage(
	providerName: string,
): Promise<MessageItem | undefined> {
	return showMessage(
		'error',
		`Rich integration with ${providerName} has been disconnected for this session, because of too many failed requests.`,
		'suppressIntegrationDisconnectedTooManyFailedRequestsWarning',
		undefined,
		{
			title: 'OK',
		},
	);
}

export function showIntegrationRequestFailed500WarningMessage(message: string): Promise<MessageItem | undefined> {
	return showMessage('error', message, 'suppressIntegrationRequestFailed500Warning', undefined, {
		title: t('git.ok', 'OK'),
	});
}

export function showIntegrationRequestTimedOutWarningMessage(providerName: string): Promise<MessageItem | undefined> {
	return showMessage(
		'error',
		tf('git.providerRequestTimedOut', { providerName: providerName }, `${providerName} request timed out.`),
		'suppressIntegrationRequestTimedOutWarning',
		undefined,
		{
			title: t('git.ok', 'OK'),
		},
	);
}

export async function showWhatsNewMessage(majorVersion: string): Promise<void> {
	const confirm = { title: t('git.ok', 'OK'), isCloseAffordance: true };
	const releaseNotes = { title: t('git.viewReleaseNotes', 'View Release Notes') };
	const message = majorVersion === '17'
		? tf('git.gitLensUpgradedToVersion17', { version: majorVersion }, `GitLens upgraded to ${majorVersion} with the all new [GitKraken AI](https://gitkraken.com/solutions/gitkraken-ai?source=gitlens&product=gitlens&utm_source=gitlens-extension&utm_medium=in-app-links) access included in GitLens Pro, AI changelog and pull request creation, and Bitbucket integration.`)
		: tf('git.gitLensUpgradedToVersion', { version: majorVersion }, `GitLens upgraded to ${majorVersion}`) + t('git.seeWhatsNew', " — see what's new.");
	const result = await showMessage(
		'info',
		message,
		undefined,
		null,
		releaseNotes,
		confirm,
	);

	if (result === releaseNotes) {
		void openUrl(urls.releaseNotes);
	}
}

export async function showMcpMessage(_current: string): Promise<void> {
	const isAutoInstallable = mcpExtensionRegistrationAllowed();
	const confirm = { title: t('git.ok', 'OK'), isCloseAffordance: true };
	const learnMore = { title: t('git.learnMore', 'Learn More') };
	const install = { title: t('git.installGitKrakenMCP', 'Install GitKraken MCP') };

	let result: MessageItem | undefined;
	if (isAutoInstallable) {
		result = await showMessage(
			'info',
			t('git.gitLensAddsGitKrakenMCP', 'GitLens adds the GitKraken MCP into your AI chat, leveraging Git and your integrations to provide context and perform actions.'),
			undefined,
			null,
			learnMore,
			confirm,
		);
	} else {
		result = await showMessage(
			'info',
			t('git.allowGitLensToAddMCP', 'Allow GitLens to add the GitKraken MCP into your AI chat, leveraging Git and your integrations (issues, PRs, etc) to provide context and perform actions. Saving you time and context switching.'),
			undefined,
			null,
			install,
			learnMore,
			confirm,
		);
	}

	if (result === install) {
		void executeCommand<Source>('gitlens.ai.mcp.install', { source: 'mcp-welcome-message' });
	}

	if (result === learnMore) {
		void openUrl(urls.helpCenterMCP);
	}
}

export async function showMessage(
	type: 'info' | 'warn' | 'error',
	message: string,
	suppressionKey?: SuppressedMessages,
	dontShowAgain: MessageItem | null = null,
	...actions: MessageItem[]
): Promise<MessageItem | undefined> {
	// 延迟导入 i18n 以避免循环依赖
	// Lazy import i18n to avoid circular dependencies
	if (dontShowAgain === null && suppressionKey != null) {
		const { t } = await import('./system/i18n');
		dontShowAgain = { title: t('messages.dontShowAgain') };
	} else if (dontShowAgain === null) {
		const { t } = await import('./system/i18n');
		dontShowAgain = { title: t('messages.dontShowAgain') };
	}
	Logger.log(`ShowMessage(${type}, '${message}', ${suppressionKey}, ${JSON.stringify(dontShowAgain)})`);

	if (suppressionKey != null && configuration.get(`advanced.messages.${suppressionKey}` as const)) {
		Logger.log(`ShowMessage(${type}, '${message}', ${suppressionKey}, ${JSON.stringify(dontShowAgain)}) skipped`);
		return undefined;
	}

	if (suppressionKey != null && dontShowAgain !== null) {
		actions.push(dontShowAgain);
	}

	let result: MessageItem | undefined = undefined;
	switch (type) {
		case 'info':
			result = await window.showInformationMessage(message, ...actions);
			break;

		case 'warn':
			result = await window.showWarningMessage(message, ...actions);
			break;

		case 'error':
			result = await window.showErrorMessage(message, ...actions);
			break;
	}

	if (suppressionKey != null && (dontShowAgain === null || result === dontShowAgain)) {
		Logger.log(
			`ShowMessage(${type}, '${message}', ${suppressionKey}, ${JSON.stringify(
				dontShowAgain,
			)}) don't show again requested`,
		);
		await suppressedMessage(suppressionKey);

		if (result === dontShowAgain) return undefined;
	}

	Logger.log(
		`ShowMessage(${type}, '${message}', ${suppressionKey}, ${JSON.stringify(dontShowAgain)}) returned ${
			result != null ? result.title : result
		}`,
	);
	return result;
}

function suppressedMessage(suppressionKey: SuppressedMessages) {
	const messages = { ...configuration.get('advanced.messages') };

	messages[suppressionKey] = true;

	for (const [key, value] of Object.entries(messages)) {
		if (value !== true) {
			// eslint-disable-next-line @typescript-eslint/no-dynamic-delete
			delete messages[key as keyof typeof messages];
		}
	}

	return configuration.update('advanced.messages', messages, ConfigurationTarget.Global);
}
