import { consume } from '@lit/context';
import { css, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { when } from 'lit/directives/when.js';
import type { State } from '../../../home/protocol';
import { GlElement } from '../../shared/components/element';
import { createI18n } from '../../shared/i18n';
import { linkBase } from '../../shared/components/styles/lit/base.css';
import { stateContext } from '../context';
import { alertStyles, homeBaseStyles } from '../home.css';
import '../../shared/components/button';

@customElement('gl-repo-alerts')
export class GlRepoAlerts extends GlElement {
	static override styles = [
		linkBase,
		homeBaseStyles,
		alertStyles,
		css`
			.alert {
				margin-bottom: 0;
			}

			.centered {
				text-align: center;
			}

			.one-line {
				white-space: nowrap;
			}

			gl-button.is-basic {
				max-width: 300px;
				width: 100%;
			}
			gl-button.is-basic + gl-button.is-basic {
				margin-top: 1rem;
			}
		`,
	];

	@property({ type: Boolean, reflect: true, attribute: 'has-alerts' })
	get hasAlerts(): boolean | undefined {
		return this.alertVisibility.header !== true ? undefined : true;
	}

	@consume<State>({ context: stateContext, subscribe: true })
	@state()
	private _state!: State;

	get alertVisibility() {
		const sections = {
			header: false,
			untrusted: false,
			noRepo: false,
			unsafeRepo: false,
		};
		if (this._state == null || this._state.discovering) {
			return sections;
		}

		if (!this._state.repositories.trusted) {
			sections.header = true;
			sections.untrusted = true;
		} else if (this._state.repositories.openCount === 0) {
			sections.header = true;
			sections.noRepo = true;
		} else if (this._state.repositories.hasUnsafe) {
			sections.header = true;
			sections.unsafeRepo = true;
		}

		return sections;
	}

	override render(): unknown {
		if (this._state == null || !this.alertVisibility.header) {
			return;
		}

		const i18n = createI18n(this._state.language);

		return html`
			${when(
				this.alertVisibility.noRepo,
				() => html`
					<div id="no-repo-alert" class="alert alert--info mb-0">
						<h1 class="alert__title">${i18n.t('home.noRepositoryDetected')}</h1>
						<div class="alert__description">
							<p>${i18n.t('home.toUseGitLens')}</p>
							<p class="centered">
								<gl-button class="is-basic" href="command:workbench.view.scm"
									>${i18n.t('home.openFolderOrRepository')}</gl-button
								>
							</p>
							<p class="mb-0">
								${i18n.t('home.ifOpenedFolder')}
								<a class="one-line" href="https://github.com/gitkraken/vscode-gitlens/issues/new/choose"
									>${i18n.t('home.createIssue')}</a
								>.
							</p>
						</div>
					</div>
				`,
			)}
			${when(
				this.alertVisibility.unsafeRepo,
				() => html`
					<div id="unsafe-repo-alert" class="alert alert--info mb-0">
						<h1 class="alert__title">${i18n.t('home.unsafeRepository')}</h1>
						<div class="alert__description">
							<p>${i18n.t('home.unableToOpenRepos')}</p>
							<p class="centered">
								<gl-button class="is-basic" href="command:workbench.view.scm"
									>${i18n.t('home.manageInSourceControl')}</gl-button
								>
							</p>
						</div>
					</div>
				`,
			)}
			${when(
				this.alertVisibility.untrusted,
				() => html`
					<div id="untrusted-alert" class="alert alert--info mb-0" aria-hidden="true">
						<h1 class="alert__title">${i18n.t('home.untrustedWorkspace')}</h1>
						<div class="alert__description">
							<p>${i18n.t('home.unableToOpenInRestrictedMode')}</p>
							<p class="centered">
								<gl-button class="is-basic" href="command:workbench.trust.manage"
									>${i18n.t('home.manageWorkspaceTrust')}</gl-button
								>
							</p>
						</div>
					</div>
				`,
			)}
		`;
	}
}
