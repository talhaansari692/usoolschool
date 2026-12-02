export type ParsedVideoSource =
  | { kind: "youtube"; embedUrl: string; videoId: string }
  | { kind: "vimeo"; embedUrl: string; videoId: string }
  | { kind: "direct"; src: string }
  | { kind: "external"; url: string };

/**
 * Safely classifies a lesson video URL for either inline HTML5 playback,
 * YouTube/Vimeo embed, or a safe external link. Rejects non-HTTP(S) schemes.
 */
export function parseVideoUrl(rawUrl?: string | null): ParsedVideoSource | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

  if (host === "youtu.be") {
    const videoId = parsed.pathname.split("/").filter(Boolean)[0];
    if (videoId) {
      return {
        kind: "youtube",
        videoId,
        embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
      };
    }
  }

  if (host === "youtube.com" || host === "m.youtube.com") {
    const vParam = parsed.searchParams.get("v");
    const pathParts = parsed.pathname.split("/").filter(Boolean);
    const videoId =
      vParam ??
      (pathParts[0] === "embed" || pathParts[0] === "shorts"
        ? pathParts[1]
        : undefined);
    if (videoId) {
      return {
        kind: "youtube",
        videoId,
        embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
      };
    }
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const videoId = parsed.pathname.split("/").filter(Boolean).pop();
    if (videoId && /^\d+$/.test(videoId)) {
      return {
        kind: "vimeo",
        videoId,
        embedUrl: `https://player.vimeo.com/video/${videoId}`,
      };
    }
  }

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname)) {
    return { kind: "direct", src: parsed.toString() };
  }

  return { kind: "external", url: parsed.toString() };
}
