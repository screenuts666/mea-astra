import { Injectable, inject } from '@angular/core';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { FirebaseService } from './firebase.service';

export interface BrandBackgroundPreset {
  readonly id: string;
  readonly label: string;
  readonly hex: string;
}

export const BRAND_BACKGROUNDS: readonly BrandBackgroundPreset[] = [
  { id: 'gallery', label: 'Galleria MEA ASTRA', hex: '#F3F3F3' },
  { id: 'white', label: 'Bianco Puro', hex: '#FFFFFF' },
  { id: 'stone', label: 'Pietra Calda', hex: '#D5D5C3' },
];

export interface PhotoStudioOptions {
  readonly removeBackground: boolean;
  readonly autoWhiteBalance: boolean;
  readonly exposure: number; // -30 .. +30
  readonly backgroundHex: string;
  readonly maxDimension: number;
  readonly webpQuality: number; // 0 .. 1
  readonly paddingRatio: number; // e.g. 0.06
}

export interface PhotoStudioResult {
  readonly originalPreviewUrl: string;
  readonly processedPreviewUrl: string;
  readonly processedBlob: Blob;
  readonly width: number;
  readonly height: number;
  readonly originalBytes: number;
  readonly processedBytes: number;
}

/**
 * Client-side Photo Studio for MEA ASTRA Backoffice:
 * 1) Lazy-loaded ONNX/WASM AI background removal (`@imgly/background-removal`)
 * 2) Gray-world Auto White Balance + Exposure normalization on HTML5 Canvas
 * 3) Brand background composition & WebP optimization + Firebase Storage upload
 */
@Injectable({ providedIn: 'root' })
export class PhotoStudioService {
  private readonly firebase = inject(FirebaseService);

  async processImage(
    source: File | Blob,
    options: PhotoStudioOptions,
    onProgress?: (label: string) => void,
  ): Promise<PhotoStudioResult> {
    onProgress?.('Caricamento e ridimensionamento immagine...');
    const originalPreviewUrl = URL.createObjectURL(source);

    const resized = await this.decodeAndResizeToCanvas(source, options.maxDimension);
    let workingCanvas = resized.canvas;

    if (options.removeBackground) {
      onProgress?.('Rimozione sfondo AI in corso (solo client-side)...');
      const pngBlob = await this.canvasToBlob(workingCanvas, 'image/png', 0.95);
      const { removeBackground } = await import('@imgly/background-removal');
      const fgBlob = await removeBackground(pngBlob, {
        output: { format: 'image/png', quality: 0.95 },
      });
      const fgDecoded = await this.decodeAndResizeToCanvas(fgBlob, options.maxDimension);
      workingCanvas = fgDecoded.canvas;
    }

    if (options.autoWhiteBalance || options.exposure !== 0) {
      onProgress?.('Bilanciamento del bianco e luminosità...');
      this.applyAutoWhiteBalanceAndExposure(
        workingCanvas,
        options.autoWhiteBalance,
        options.exposure,
      );
    }

    onProgress?.('Composizione sfondo e conversione WebP...');
    const finalCanvas = options.removeBackground
      ? this.compositeOntoBackground(workingCanvas, options.backgroundHex, options.paddingRatio)
      : workingCanvas;

    const processedBlob = await this.canvasToBlob(finalCanvas, 'image/webp', options.webpQuality);
    const processedPreviewUrl = URL.createObjectURL(processedBlob);

    return {
      originalPreviewUrl,
      processedPreviewUrl,
      processedBlob,
      width: finalCanvas.width,
      height: finalCanvas.height,
      originalBytes: source.size,
      processedBytes: processedBlob.size,
    };
  }

  /**
   * Converts a static local image URL (e.g. `assets/images/products/...jpg`) into an optimized WebP Blob.
   */
  async convertUrlToWebpBlob(
    assetUrl: string,
    maxDimension = 1400,
    webpQuality = 0.88,
  ): Promise<{ blob: Blob; width: number; height: number }> {
    const res = await fetch(assetUrl);
    if (!res.ok) {
      throw new Error(`Impossibile leggere asset ${assetUrl}`);
    }
    const sourceBlob = await res.blob();
    const { canvas } = await this.decodeAndResizeToCanvas(sourceBlob, maxDimension);
    const blob = await this.canvasToBlob(canvas, 'image/webp', webpQuality);
    return { blob, width: canvas.width, height: canvas.height };
  }

  async uploadProductWebp(
    blob: Blob,
    semanticSlug: string,
  ): Promise<{ url: string; storagePath: string; filename: string }> {
    const filename = this.slugifyFilename(semanticSlug);
    const fullPath = this.firebase.storagePath(`public/products/${filename}`);
    const storageRef = ref(this.firebase.storage, fullPath);

    await uploadBytes(storageRef, blob, {
      contentType: 'image/webp',
      cacheControl: 'public, max-age=31536000',
    });

    const url = await getDownloadURL(storageRef);
    return { url, storagePath: fullPath, filename };
  }

  slugifyFilename(raw: string): string {
    const clean = raw
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\.webp$/i, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return `${clean || 'mea-astra-ceramica'}.webp`;
  }

  private async decodeAndResizeToCanvas(
    blob: Blob,
    maxDimension: number,
  ): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
    const bitmap = await createImageBitmap(blob);
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      throw new Error('Contesto Canvas 2D non disponibile.');
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    return { canvas, width, height };
  }

  private applyAutoWhiteBalanceAndExposure(
    canvas: HTMLCanvasElement,
    autoWhiteBalance: boolean,
    exposure: number,
  ): void {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return;
    }

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    let rGain = 1;
    let gGain = 1;
    let bGain = 1;

    if (autoWhiteBalance) {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;

      // Sample every 4th pixel ignoring transparent background pixels
      for (let i = 0; i < data.length; i += 16) {
        const alpha = data[i + 3] ?? 0;
        if (alpha < 25) {
          continue;
        }
        rSum += data[i] ?? 0;
        gSum += data[i + 1] ?? 0;
        bSum += data[i + 2] ?? 0;
        count += 1;
      }

      if (count > 0) {
        const avgR = Math.max(1, rSum / count);
        const avgG = Math.max(1, gSum / count);
        const avgB = Math.max(1, bSum / count);
        const gray = (avgR + avgG + avgB) / 3;

        // Clamp gains gently to preserve warm ceramic glaze character
        rGain = this.clamp(gray / avgR, 0.85, 1.18);
        gGain = this.clamp(gray / avgG, 0.88, 1.15);
        bGain = this.clamp(gray / avgB, 0.85, 1.18);
      }
    }

    const exposureFactor = 1 + exposure / 100;

    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3] ?? 0;
      if (alpha === 0) {
        continue;
      }
      data[i] = this.clampByte((data[i] ?? 0) * rGain * exposureFactor);
      data[i + 1] = this.clampByte((data[i + 1] ?? 0) * gGain * exposureFactor);
      data[i + 2] = this.clampByte((data[i + 2] ?? 0) * bGain * exposureFactor);
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private compositeOntoBackground(
    fgCanvas: HTMLCanvasElement,
    backgroundHex: string,
    paddingRatio: number,
  ): HTMLCanvasElement {
    const out = document.createElement('canvas');
    out.width = fgCanvas.width;
    out.height = fgCanvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) {
      return fgCanvas;
    }

    ctx.fillStyle = backgroundHex;
    ctx.fillRect(0, 0, out.width, out.height);

    const padX = Math.round(out.width * paddingRatio);
    const padY = Math.round(out.height * paddingRatio);
    const drawW = Math.max(1, out.width - padX * 2);
    const drawH = Math.max(1, out.height - padY * 2);
    ctx.drawImage(fgCanvas, padX, padY, drawW, drawH);

    return out;
  }

  private canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob> {
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error(`Conversione ${mime} non riuscita.`));
          }
        },
        mime,
        quality,
      );
    });
  }

  private clamp(val: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, val));
  }

  private clampByte(val: number): number {
    return Math.min(255, Math.max(0, Math.round(val)));
  }
}
