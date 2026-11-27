/** Text a README visitor would see outside of images (used to enforce image-only output). */
export function visibleText(markdown: string): string {
  return markdown
    .replace(/<picture>[\s\S]*?<\/picture>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/^\s*---\s*$/gm, '')
    .trim();
}
