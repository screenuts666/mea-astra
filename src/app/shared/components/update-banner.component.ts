import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';
import { VersionService } from '../../core/services/version.service';

@Component({
  selector: 'app-update-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (versionService.updateAvailable()) {
      <aside class="ma-update-bar" role="status" aria-live="polite">
        <div class="ma-container ma-update-bar__inner">
          <div class="ma-update-bar__text">
            <span class="ma-mono">
              @if (versionService.forceRefresh()) {
                {{ i18n.pick(i18n.strings.update.forced) }}
              } @else {
                {{ i18n.pick(i18n.strings.update.available) }}
              }
            </span>
            <span class="ma-update-bar__ver">v{{ versionService.remoteVersion() }}</span>
          </div>
          <button
            type="button"
            class="ma-btn ma-btn--inverse ma-btn--sm"
            (click)="versionService.applyUpdate()"
          >
            {{ i18n.pick(i18n.strings.update.button) }}
          </button>
        </div>
      </aside>
    }
  `,
  styles: [
    `
      .ma-update-bar {
        background: var(--ma-black);
        color: var(--ma-white);
        border-bottom: 1px solid #2b2b2b;
        padding-block: 0.6rem;
        position: relative;
        z-index: 60;
      }

      .ma-update-bar__inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .ma-update-bar__text {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
      }

      .ma-update-bar__ver {
        font-family: var(--ma-font-mono);
        font-size: 0.72rem;
        padding: 0.15rem 0.45rem;
        border: 1px solid rgba(255, 255, 255, 0.4);
      }
    `,
  ],
})
export class UpdateBannerComponent {
  readonly versionService = inject(VersionService);
  readonly i18n = inject(I18nService);
}
