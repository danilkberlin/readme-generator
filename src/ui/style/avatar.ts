/** Loads an image (URL or File) into a small canvas and returns RGBA pixels. */
export async function loadImagePixels(source: string | File, size = 64): Promise<Uint8ClampedArray> {
  const url = typeof source === 'string' ? source : URL.createObjectURL(source);
  try {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas is not available');
    ctx.drawImage(image, 0, 0, size, size);
    return ctx.getImageData(0, 0, size, size).data;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'SecurityError') {
      throw new Error('The image host does not allow reading pixels (CORS). Try uploading the image instead.');
    }
    throw error instanceof Error ? error : new Error('Could not load image');
  } finally {
    if (typeof source !== 'string') URL.revokeObjectURL(url);
  }
}

export const avatarUrlFor = (username: string, apiAvatar?: string) =>
  apiAvatar ? `${apiAvatar}${apiAvatar.includes('?') ? '&' : '?'}s=128` : `https://avatars.githubusercontent.com/${encodeURIComponent(username)}?s=128`;
