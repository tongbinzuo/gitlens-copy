import { t, tf } from './system/i18n';
import type { Uri } from 'vscode';
// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import { CancellationError as _CancellationError } from 'vscode';
import type { Response } from '@env/fetch';
import type { RequiredSubscriptionPlanIds, Subscription } from './plus/gk/models/subscription';
import { isSubscriptionPaidPlan } from './plus/gk/utils/subscription.utils';

export class AccessDeniedError extends Error {
	public readonly subscription: Subscription;
	public readonly required: RequiredSubscriptionPlanIds | undefined;

	constructor(subscription: Subscription, required: RequiredSubscriptionPlanIds | undefined) {
		let message;
		if (subscription.account?.verified === false) {
			message = t('git.emailVerificationRequired', 'Email verification required');
		} else if (required != null && isSubscriptionPaidPlan(required)) {
			message = t('git.gitLensProRequired', 'GitLens Pro required');
		} else {
			message = t('git.planRequired', 'Plan required');
		}

		super(message);

		this.subscription = subscription;
		this.required = required;
		Error.captureStackTrace?.(this, new.target);
	}
}

export class AccountValidationError extends Error {
	readonly original?: Error;
	readonly statusCode?: number;
	readonly statusText?: string;

	constructor(message: string, original?: Error, statusCode?: number, statusText?: string) {
		message += `; status=${statusCode}: ${statusText}`;
		super(message);

		this.original = original;
		this.statusCode = statusCode;
		this.statusText = statusText;
		Error.captureStackTrace?.(this, new.target);
	}
}

export const enum AuthenticationErrorReason {
	UserDidNotConsent = 1,
	Unauthorized = 2,
	Forbidden = 3,
}

export class AuthenticationError extends Error {
	readonly id: string;
	readonly original?: Error;
	readonly reason: AuthenticationErrorReason | undefined;

	constructor(id: string, reason?: AuthenticationErrorReason, original?: Error);
	constructor(id: string, message?: string, original?: Error);
	constructor(id: string, messageOrReason: string | AuthenticationErrorReason | undefined, original?: Error) {
		let message;
		let reason: AuthenticationErrorReason | undefined;
		if (messageOrReason == null) {
			message = tf('git.unableToGetAuthenticationSession', { id: id }, `Unable to get required authentication session for '${id}'`);
		} else if (typeof messageOrReason === 'string') {
			message = messageOrReason;
			reason = undefined;
		} else {
			reason = messageOrReason;
			switch (reason) {
				case AuthenticationErrorReason.UserDidNotConsent:
					message = tf('git.authenticationRequiredForOperation', { id: id }, `'${id}' authentication is required for this operation`);
					break;
				case AuthenticationErrorReason.Unauthorized:
					message = tf('git.credentialsInvalidOrExpired', { id: id }, `Your '${id}' credentials are either invalid or expired`);
					break;
				case AuthenticationErrorReason.Forbidden:
					message = tf('git.credentialsDoNotHaveAccess', { id: id }, `Your '${id}' credentials do not have the required access`);
					break;
			}
		}
		super(message);

		this.id = id;
		this.original = original;
		this.reason = reason;
		Error.captureStackTrace?.(this, new.target);
	}
}

export class AuthenticationRequiredError extends Error {
	constructor() {
		super(t('git.authenticationRequired', 'Authentication required'));

		Error.captureStackTrace?.(this, new.target);
	}
}

export class CancellationError extends _CancellationError {
	constructor(public readonly original?: Error) {
		super();

		if (this.original) {
			if (this.original.message.startsWith(t('git.operationCancelled', 'Operation cancelled'))) {
				this.message = this.original.message;
			} else {
				this.message = `${t('git.operationCancelled', 'Operation cancelled')}; ${this.original.message}`;
			}
		} else {
			this.message = t('git.operationCancelled', 'Operation cancelled');
		}
		Error.captureStackTrace?.(this, new.target);
	}
}

export function isCancellationError(ex: unknown): ex is CancellationError {
	return ex instanceof CancellationError || ex instanceof _CancellationError;
}

export class ExtensionNotFoundError extends Error {
	constructor(
		public readonly extensionId: string,
		public readonly extensionName: string,
	) {
		super(
			tf('git.unableToFindExtension', { name: extensionName, id: extensionId }, `Unable to find the ${extensionName} extension (${extensionId}). Please ensure it is installed and enabled.`),
		);

		Error.captureStackTrace?.(this, new.target);
	}
}

export const enum OpenVirtualRepositoryErrorReason {
	RemoteHubApiNotFound = 1,
	NotAGitHubRepository = 2,
	GitHubAuthenticationNotFound = 3,
	GitHubAuthenticationDenied = 4,
}

export class OpenVirtualRepositoryError extends Error {
	readonly original?: Error;
	readonly reason: OpenVirtualRepositoryErrorReason | undefined;
	readonly repoPath: string;

	constructor(repoPath: string, reason?: OpenVirtualRepositoryErrorReason, original?: Error);
	constructor(repoPath: string, message?: string, original?: Error);
	constructor(
		repoPath: string,
		messageOrReason: string | OpenVirtualRepositoryErrorReason | undefined,
		original?: Error,
	) {
		let message;
		let reason: OpenVirtualRepositoryErrorReason | undefined;
		if (messageOrReason == null) {
			message = tf('git.unableToOpenVirtualRepository', { repoPath: repoPath }, `Unable to open the virtual repository: ${repoPath}`);
		} else if (typeof messageOrReason === 'string') {
			message = messageOrReason;
			reason = undefined;
		} else {
			reason = messageOrReason;
			let reasonText = '';
			switch (reason) {
				case OpenVirtualRepositoryErrorReason.RemoteHubApiNotFound:
					reasonText = t('git.unableToGetRequiredApi', 'Unable to get required api from the GitHub Repositories extension. Please ensure that the GitHub Repositories extension is installed and enabled');
					break;
				case OpenVirtualRepositoryErrorReason.NotAGitHubRepository:
					reasonText = t('git.onlyGitHubRepositoriesSupported', 'Only GitHub repositories are supported currently');
					break;
				case OpenVirtualRepositoryErrorReason.GitHubAuthenticationNotFound:
					reasonText = t('git.unableToGetGitHubAuthentication', 'Unable to get required GitHub authentication');
					break;
				case OpenVirtualRepositoryErrorReason.GitHubAuthenticationDenied:
					reasonText = t('git.githubAuthenticationRequired', 'GitHub authentication is required');
					break;
			}
			message = tf('git.unableToOpenVirtualRepositoryWithReason', { repoPath: repoPath, reason: reasonText }, `Unable to open the virtual repository: ${repoPath}; ${reasonText}`);
		}
		super(message);

		this.original = original;
		this.reason = reason;
		this.repoPath = repoPath;
		Error.captureStackTrace?.(this, new.target);
	}
}

export class ProviderFetchError extends Error {
	get status(): number {
		return this.response.status;
	}

	get statusText(): string {
		return this.response.statusText;
	}

	constructor(
		provider: string,
		public readonly response: Response,
		errors?: { message: string }[],
	) {
		super(
			`${provider} request failed: ${!response.ok ? `(${response.status}) ${response.statusText}. ` : ''}${
				errors?.length ? errors[0].message : ''
			}`,
		);

		Error.captureStackTrace?.(this, new.target);
	}
}

export class ProviderNotFoundError extends Error {
	constructor(pathOrUri: string | Uri | undefined) {
		super(
			`No provider registered for '${
				pathOrUri == null
					? String(pathOrUri)
					: typeof pathOrUri === 'string'
						? pathOrUri
						: pathOrUri.toString(true)
			}'`,
		);

		Error.captureStackTrace?.(this, new.target);
	}
}

export class ProviderNotSupportedError extends Error {
	constructor(provider: string) {
		super(`Action is not supported on the ${provider} provider.`);

		Error.captureStackTrace?.(this, new.target);
	}
}

export class RequestClientError extends Error {
	constructor(public readonly original: Error) {
		super(original.message);

		Error.captureStackTrace?.(this, new.target);
	}
}

export class RequestNotFoundError extends Error {
	constructor(public readonly original: Error) {
		super(original.message);

		Error.captureStackTrace?.(this, new.target);
	}
}

export class RequestRateLimitError extends Error {
	constructor(
		public readonly original: Error,
		public readonly token: string | undefined,
		public readonly resetAt: number | undefined,
	) {
		super(original.message);

		Error.captureStackTrace?.(this, new.target);
	}
}

export class RequestGoneError extends Error {
	constructor(public readonly original: Error) {
		super(original.message);

		Error.captureStackTrace?.(this, new.target);
	}
}

export class RequestUnprocessableEntityError extends Error {
	constructor(public readonly original: Error) {
		super(original.message);

		Error.captureStackTrace?.(this, new.target);
	}
}

export class RequestsAreBlockedTemporarilyError extends Error {
	constructor() {
		super('Requests are blocked');

		Error.captureStackTrace?.(this, new.target);
	}
}

export class RequiresIntegrationError extends Error {
	constructor(message: string) {
		super(message);
		Error.captureStackTrace?.(this, new.target);
	}
}

export const enum AIErrorReason {
	DeniedByOrganization,
	DeniedByUser,
	NoEntitlement,
	NoRequestData,
	RateLimitExceeded,
	RateLimitOrFundsExceeded,
	RequestTooLarge,
	ModelNotSupported,
	ServiceCapacityExceeded,
	Unauthorized,
	UserQuotaExceeded,
}

export class AIError extends Error {
	readonly original?: Error;
	readonly reason: AIErrorReason | undefined;

	constructor(reason: AIErrorReason, original?: Error) {
		let message;
		switch (reason) {
			case AIErrorReason.NoEntitlement:
				message = t('git.youDoNotHaveEntitlement', 'You do not have the required entitlement to use this feature');
				break;
			case AIErrorReason.RequestTooLarge:
				message = t('git.requestTooLarge', 'The request is too large');
				break;
			case AIErrorReason.UserQuotaExceeded:
				message = t('git.exceededUserTokenLimit', 'You have exceeded your user token limit');
				break;
			case AIErrorReason.RateLimitExceeded:
				message = t('git.rateLimitExceeded', 'Rate limit exceeded');
				break;
			case AIErrorReason.RateLimitOrFundsExceeded:
				message = t('git.rateLimitOrFundsExceeded', 'Rate limit exceeded or your account is out of funds');
				break;
			case AIErrorReason.ServiceCapacityExceeded:
				message = t('git.serviceCapacityExceeded', 'Service capacity exceeded');
				break;
			case AIErrorReason.NoRequestData:
				message = original?.message ?? t('git.noRequestData', 'No data was provided for the request');
				break;
			case AIErrorReason.ModelNotSupported:
				message = t('git.modelNotSupported', 'Model not supported for this request');
				break;
			case AIErrorReason.Unauthorized:
				message = t('git.notAuthorizedToUseProvider', 'You are not authorized to use the specified provider or model');
				break;
			case AIErrorReason.DeniedByOrganization:
				message = t('git.organizationDeniedAccess', 'Your organization has denied access to the specified provider or model');
				break;
			case AIErrorReason.DeniedByUser:
				message = t('git.userDeniedAccess', 'You have denied access to the specified provider or model');
				break;
			default:
				message = original?.message ?? t('git.unknownErrorOccurred', 'An unknown error occurred');
				break;
		}

		super(message);

		this.original = original;
		this.reason = reason;
		Error.captureStackTrace?.(this, new.target);
	}
}

export class AINoRequestDataError extends AIError {
	constructor(message?: string) {
		super(AIErrorReason.NoRequestData, message ? new Error(message) : undefined);

		Error.captureStackTrace?.(this, new.target);
	}
}
