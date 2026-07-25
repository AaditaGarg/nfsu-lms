import { useEffect, useRef, useState } from "react";
import { PlayCircle, VideoOff } from "lucide-react";
import { resolvePlayback } from "@/lib/adapters/video";

/**
 * Video lecture surface. Uses the video adapter to resolve a playable source
 * (direct now; signed HLS via Mux/Cloudflare later). Falls back to a clean
 * placeholder when no source is available.
 */
export function VideoPlayer({ video, title, onEnded }) {
  const ref = useRef(null);
  const [source, setSource] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setError(false);
    setSource(null);
    resolvePlayback(video).then((s) => {
      if (active) setSource(s);
    });
    return () => {
      active = false;
    };
  }, [video]);

  if (source && source.src && !error) {
    return (
      <div className="overflow-hidden rounded-lg bg-black">
        <video
          ref={ref}
          key={source.src}
          src={source.src}
          poster={source.poster}
          controls
          controlsList="nodownload"
          onError={() => setError(true)}
          onEnded={onEnded}
          className="aspect-video w-full"
        >
          <track kind="captions" />
        </video>
      </div>
    );
  }

  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center rounded-lg border border-border bg-sidebar text-sidebar-foreground">
      {error ? <VideoOff className="size-10 text-white/40" /> : <PlayCircle className="size-12 text-white/40" />}
      <p className="mt-3 text-sm text-white/60">{error ? "This video couldn't be loaded here." : "Video preview"}</p>
      <p className="mt-1 max-w-sm px-6 text-center text-xs text-white/40">{title}</p>
    </div>
  );
}
