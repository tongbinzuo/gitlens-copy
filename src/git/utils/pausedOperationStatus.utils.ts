import { t } from '../../system/i18n';

export const pausedOperationStatusStringsByType = {
	'cherry-pick': {
		label: t('git.cherryPicking', 'Cherry picking'),
		conflicts: t('git.resolveConflictsToContinueCherryPicking', 'Resolve conflicts to continue cherry picking'),
		directionality: t('git.into', 'into'),
	},
	merge: {
		label: t('git.merging', 'Merging'),
		conflicts: t('git.resolveConflictsToContinueMerging', 'Resolve conflicts to continue merging'),
		directionality: t('git.into', 'into'),
	},
	rebase: {
		label: t('git.rebasing', 'Rebasing'),
		conflicts: t('git.resolveConflictsToContinueRebasing', 'Resolve conflicts to continue rebasing'),
		directionality: t('git.onto', 'onto'),
		pending: t('git.pendingRebaseOf', 'Pending rebase of'),
	},
	revert: {
		label: t('git.reverting', 'Reverting'),
		conflicts: t('git.resolveConflictsToContinueReverting', 'Resolve conflicts to continue reverting'),
		directionality: t('git.in', 'in'),
	},
} as const;
