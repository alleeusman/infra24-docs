// Finds <Screenshot file="..."> references in a page body.
export function screenshotRefs(body) {
  return [...body.matchAll(/<Screenshot\b[^>]*?\bfile=["']([^"']+)["']/g)].map((m) => m[1]);
}
