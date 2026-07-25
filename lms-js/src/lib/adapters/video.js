/**
 * Video capability adapter.
 *
 * Contract: given a lecture's video reference, return a playable source and
 * (optionally) a short-lived signed URL. The default implementation plays a
 * direct URL. Swap in Mux / Cloudflare Stream / Bunny later by implementing the
 * same `resolvePlayback` shape - feature code never changes.
 */

const PROVIDER = import.meta.env.VITE_VIDEO_PROVIDER || "direct";

/**
 * @param {{ provider?: string, playbackId?: string, url?: string, hls?: string }} video
 * @returns {Promise<{ kind: "hls"|"file"|"none", src: string|null, poster?: string }>}
 */
export async function resolvePlayback(video) {
  if (!video) return { kind: "none", src: null };

  switch (PROVIDER) {
    // case "mux": {
    //   const token = await requestSignedToken(video.playbackId); // via Cloud Function
    //   return { kind: "hls", src: `https://stream.mux.com/${video.playbackId}.m3u8?token=${token}` };
    // }
    case "direct":
    default:
      if (video.hls) return { kind: "hls", src: video.hls, poster: video.poster };
      return { kind: "file", src: video.url || null, poster: video.poster };
  }
}

export const videoAdapter = { provider: PROVIDER, resolvePlayback };
