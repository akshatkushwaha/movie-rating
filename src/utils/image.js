const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export function tmdbImageUrl(path, size = "w300") {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function createPlaceholderDataUri(
  label = "No Image",
  width = 300,
  height = 450
) {
  const safeText = escapeXml(String(label).slice(0, 28));
  const fontSize = Math.max(14, Math.round(Math.min(width, height) * 0.08));
  const iconSize = Math.round(Math.min(width, height) * 0.2);
  const cx = Math.round(width / 2);
  const cy = Math.round(height / 2) - Math.round(fontSize * 0.8);
  const iconHalf = Math.round(iconSize / 2);

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="100%" height="100%" fill="#1f242d"/>`,
    `<g transform="translate(${cx - iconHalf}, ${cy - iconHalf})" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`,
    `<rect x="2" y="2" width="${iconSize - 4}" height="${iconSize - 4}" rx="4"/>`,
    `<circle cx="${Math.round(iconSize * 0.34)}" cy="${Math.round(iconSize * 0.36)}" r="${Math.max(2, Math.round(iconSize * 0.08))}"/>`,
    `<path d="M${Math.round(iconSize * 0.14)} ${Math.round(iconSize * 0.78)} L${Math.round(iconSize * 0.42)} ${Math.round(iconSize * 0.52)} L${Math.round(iconSize * 0.62)} ${Math.round(iconSize * 0.7)} L${Math.round(iconSize * 0.86)} ${Math.round(iconSize * 0.45)}"/>`,
    `</g>`,
    `<text x="50%" y="${cy + iconHalf + fontSize + 10}" text-anchor="middle" fill="#94a3b8" font-family="system-ui, -apple-system, sans-serif" font-size="${fontSize}" font-weight="600">${safeText}</text>`,
    `</svg>`,
  ].join("");

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
