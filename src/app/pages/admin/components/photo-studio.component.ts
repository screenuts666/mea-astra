import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductMedia } from '../../../core/models/catalog.models';
import {
  BRAND_BACKGROUNDS,
  PhotoStudioResult,
  PhotoStudioService,
} from '../../../core/services/photo-studio.service';

@Component({
  selector: 'app-photo-studio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="ma-studio">
      <div class="ma-studio__head">
        <div>
          <span class="ma-pill ma-pill--stone">PHOTO STUDIO AI · CLIENT-SIDE</span>
          <h3 class="ma-h3">Scontorno, White Balance &amp; WebP SEO</h3>
        </div>
        <label class="ma-btn ma-btn--outline ma-btn--sm ma-studio__file-btn">
          <span>Scegli foto</span>
          <input
            type="file"
            accept="image/*"
            class="ma-sr-only"
            (change)="onFileSelected($event)"
          />
        </label>
      </div>

      @if (selectedFile()) {
        <div class="ma-studio__controls">
          <label class="ma-studio__toggle">
            <input type="checkbox" [(ngModel)]="removeBackground" name="psRemoveBg" />
            <span>Rimozione sfondo AI (WASM/ONNX gratis)</span>
          </label>
          <label class="ma-studio__toggle">
            <input type="checkbox" [(ngModel)]="autoWhiteBalance" name="psWhiteBal" />
            <span>Auto White Balance</span>
          </label>

          <label class="ma-studio__range">
            <span class="ma-mono">Esposizione ({{ exposure > 0 ? '+' + exposure : exposure }}%)</span>
            <input type="range" min="-30" max="30" [(ngModel)]="exposure" name="psExposure" />
          </label>

          @if (removeBackground) {
            <div class="ma-studio__bgs">
              <span class="ma-mono">Sfondo uniforme:</span>
              <div class="ma-studio__swatches">
                @for (bg of brandBackgrounds; track bg.id) {
                  <button
                    type="button"
                    class="ma-swatch"
                    [class.is-active]="backgroundHex.toUpperCase() === bg.hex"
                    [style.background]="bg.hex"
                    [title]="bg.label + ' (' + bg.hex + ')'"
                    (click)="backgroundHex = bg.hex"
                  ></button>
                }
                <input
                  type="color"
                  [(ngModel)]="backgroundHex"
                  name="psCustomColor"
                  title="Colore custom"
                  class="ma-swatch-color"
                />
                <span class="ma-mono">{{ backgroundHex }}</span>
              </div>
            </div>
          }

          <button
            type="button"
            class="ma-btn ma-btn--sm"
            [disabled]="processing()"
            (click)="process()"
          >
            @if (processing()) {
              {{ progressLabel() }}
            } @else {
              Elabora anteprima Prima / Dopo
            }
          </button>
        </div>
      }

      @if (errorMsg(); as err) {
        <p class="ma-studio__error" role="alert">{{ err }}</p>
      }

      @if (result(); as res) {
        <div class="ma-studio__preview-wrap">
          <div class="ma-compare">
            <img [src]="res.processedPreviewUrl" alt="Dopo elaborazione" class="ma-compare__after" />
            <img
              [src]="res.originalPreviewUrl"
              alt="Originale"
              class="ma-compare__before"
              [style.clipPath]="'inset(0 ' + (100 - sliderPercent) + '% 0 0)'"
            />
            <div class="ma-compare__divider" [style.left.%]="sliderPercent"></div>
            <span class="ma-compare__tag ma-compare__tag--left ma-mono">PRIMA</span>
            <span class="ma-compare__tag ma-compare__tag--right ma-mono">DOPO · WebP</span>
          </div>

          <label class="ma-studio__range">
            <span class="ma-mono">Slider Prima / Dopo ({{ sliderPercent }}%)</span>
            <input type="range" min="0" max="100" [(ngModel)]="sliderPercent" name="psSlider" />
          </label>

          <p class="ma-mono ma-studio__stats">
            {{ res.width }}×{{ res.height }} px ·
            {{ formatKb(res.originalBytes) }} &rarr; {{ formatKb(res.processedBytes) }} WebP
          </p>

          <div class="ma-studio__seo">
            <label class="ma-field">
              <span class="ma-mono">Nome file semantico SEO *</span>
              <input
                type="text"
                [(ngModel)]="seoFilename"
                name="psFilename"
                placeholder="angel-thorns-mug-ceramica.webp"
                class="ma-input"
              />
            </label>
            <label class="ma-field">
              <span class="ma-mono">Alt text IT (obbligatorio) *</span>
              <input
                type="text"
                [(ngModel)]="seoAltIt"
                name="psAltIt"
                placeholder="Tazza in ceramica bianca fatta a mano MEA ASTRA"
                class="ma-input"
              />
            </label>
            <label class="ma-field">
              <span class="ma-mono">Alt text EN *</span>
              <input
                type="text"
                [(ngModel)]="seoAltEn"
                name="psAltEn"
                placeholder="Handmade white ceramic mug by MEA ASTRA"
                class="ma-input"
              />
            </label>
            <label class="ma-field">
              <span class="ma-mono">Title SEO</span>
              <input
                type="text"
                [(ngModel)]="seoTitle"
                name="psTitle"
                placeholder="Angel Thorns Mug — MEA ASTRA Roma"
                class="ma-input"
              />
            </label>

            <button
              type="button"
              class="ma-btn"
              [disabled]="uploading()"
              (click)="uploadToStorage()"
            >
              @if (uploading()) {
                Caricamento WebP su Storage...
              } @else {
                Salva WebP su Firebase Storage
              }
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .ma-studio {
        border: 1px solid #e5e5df;
        border-radius: 12px;
        background: #fafaf7;
        padding: 1.25rem;
      }

      .ma-studio__head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;

        .ma-h3 {
          margin: 0.4rem 0 0;
          font-size: 1.08rem;
        }
      }

      .ma-studio__file-btn {
        cursor: pointer;
      }

      .ma-studio__controls {
        margin-top: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        padding-top: 0.9rem;
        border-top: 1px solid var(--ma-border);
      }

      .ma-studio__toggle {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.92rem;
        cursor: pointer;
      }

      .ma-studio__range {
        display: flex;
        flex-direction: column;
        gap: 0.3rem;

        input {
          width: 100%;
          accent-color: #000000;
        }
      }

      .ma-studio__bgs {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
      }

      .ma-studio__swatches {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .ma-swatch {
        width: 28px;
        height: 28px;
        border: 1px solid #999999;
        cursor: pointer;

        &.is-active {
          outline: 2px solid #000000;
          outline-offset: 2px;
        }
      }

      .ma-swatch-color {
        width: 32px;
        height: 28px;
        border: 1px solid #000000;
        padding: 0;
        background: #ffffff;
      }

      .ma-studio__error {
        margin: 0.85rem 0 0;
        padding: 0.65rem 0.85rem;
        background: var(--ma-danger-bg);
        color: var(--ma-danger);
        border: 1px solid var(--ma-danger);
        font-size: 0.88rem;
      }

      .ma-studio__preview-wrap {
        margin-top: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
      }

      .ma-compare {
        position: relative;
        width: 100%;
        max-width: 440px;
        aspect-ratio: 4 / 5;
        background: var(--ma-white);
        border: 1px solid #dcdcd4;
        border-radius: 10px;
        overflow: hidden;

        img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
      }

      .ma-compare__divider {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        background: #000000;
        pointer-events: none;
      }

      .ma-compare__tag {
        position: absolute;
        top: 0.5rem;
        padding: 0.18rem 0.45rem;
        background: rgba(0, 0, 0, 0.78);
        color: #ffffff;
        font-size: 0.65rem;
      }

      .ma-compare__tag--left {
        left: 0.5rem;
      }

      .ma-compare__tag--right {
        right: 0.5rem;
      }

      .ma-studio__stats {
        color: var(--ma-muted);
        margin: 0;
      }

      .ma-studio__seo {
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
        padding-top: 0.85rem;
        border-top: 1px solid var(--ma-border);
      }

      .ma-field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .ma-input {
        width: 100%;
        padding: 0.65rem 0.85rem;
        border: 1px solid #d5d5cd;
        border-radius: 8px;
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-sans);
        font-size: 0.94rem;
        transition: border-color 150ms ease, box-shadow 150ms ease;

        &:focus {
          outline: none;
          border-color: #1c1c1a;
          box-shadow: 0 0 0 3px rgba(28, 28, 26, 0.08);
        }
      }
    `,
  ],
})
export class PhotoStudioComponent {
  private readonly studio = inject(PhotoStudioService);

  @Input() suggestedSlug = '';
  @Input() suggestedName = '';
  @Output() mediaUploaded = new EventEmitter<ProductMedia>();

  readonly brandBackgrounds = BRAND_BACKGROUNDS;
  readonly selectedFile = signal<File | null>(null);
  readonly result = signal<PhotoStudioResult | null>(null);
  readonly processing = signal<boolean>(false);
  readonly uploading = signal<boolean>(false);
  readonly progressLabel = signal<string>('Elaborazione...');
  readonly errorMsg = signal<string | null>(null);

  removeBackground = true;
  autoWhiteBalance = true;
  exposure = 4;
  backgroundHex = '#F3F3F3';
  sliderPercent = 50;

  seoFilename = '';
  seoAltIt = '';
  seoAltEn = '';
  seoTitle = '';

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.errorMsg.set(null);
    this.result.set(null);
    this.selectedFile.set(file);

    if (file) {
      const baseSlug = this.suggestedSlug || file.name.replace(/\.[^.]+$/, '');
      this.seoFilename = this.studio.slugifyFilename(`${baseSlug}-${Date.now().toString().slice(-4)}`);
      if (!this.seoAltIt && this.suggestedName) {
        this.seoAltIt = `${this.suggestedName} — ceramica artigianale MEA ASTRA Roma`;
      }
      if (!this.seoAltEn && this.suggestedName) {
        this.seoAltEn = `${this.suggestedName} — handmade ceramic by MEA ASTRA Rome`;
      }
      if (!this.seoTitle && this.suggestedName) {
        this.seoTitle = `${this.suggestedName} — MEA ASTRA`;
      }
    }
  }

  async process(): Promise<void> {
    const file = this.selectedFile();
    if (!file || this.processing()) {
      return;
    }

    this.errorMsg.set(null);
    this.processing.set(true);
    try {
      const res = await this.studio.processImage(
        file,
        {
          removeBackground: this.removeBackground,
          autoWhiteBalance: this.autoWhiteBalance,
          exposure: this.exposure,
          backgroundHex: this.backgroundHex,
          maxDimension: 1400,
          webpQuality: 0.88,
          paddingRatio: 0.06,
        },
        (step) => this.progressLabel.set(step),
      );
      this.result.set(res);
      this.sliderPercent = 50;
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Errore durante l’elaborazione immagine. Prova disattivando lo scontorno AI.';
      this.errorMsg.set(msg);
    } finally {
      this.processing.set(false);
    }
  }

  async uploadToStorage(): Promise<void> {
    const res = this.result();
    if (!res || this.uploading()) {
      return;
    }

    if (this.seoAltIt.trim().length < 4 || this.seoFilename.trim().length < 3) {
      this.errorMsg.set('Inserisci nome file semantico e Alt text IT prima del salvataggio SEO.');
      return;
    }

    this.errorMsg.set(null);
    this.uploading.set(true);
    try {
      const uploaded = await this.studio.uploadProductWebp(res.processedBlob, this.seoFilename);
      const media: ProductMedia = {
        url: uploaded.url,
        storagePath: uploaded.storagePath,
        filename: uploaded.filename,
        alt: {
          it: this.seoAltIt.trim(),
          en: this.seoAltEn.trim() || this.seoAltIt.trim(),
        },
        title: this.seoTitle.trim() || this.seoAltIt.trim(),
        width: res.width,
        height: res.height,
        isPrimary: false,
      };
      this.mediaUploaded.emit(media);
      this.selectedFile.set(null);
      this.result.set(null);
    } catch (err: unknown) {
      this.errorMsg.set(
        err instanceof Error ? err.message : 'Errore upload su Firebase Storage.',
      );
    } finally {
      this.uploading.set(false);
    }
  }

  formatKb(bytes: number): string {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
}
