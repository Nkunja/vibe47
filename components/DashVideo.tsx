"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import type { MediaPlayerClass } from "dashjs";

type DashVideoProps = Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "src"> & {
  /**
   * Preferred: a media/trailer id. Resolved server-side via
   * /api/document/videos/{mediaId}/stream-url into a fresh manifest URL + (if the content is
   * DRM-protected) a session-scoped Widevine license URL — see docs/video.md §8.
   */
  mediaId?: string;
  /** Fallback: an already-resolved playable URL, used if mediaId is absent or resolution fails. */
  src?: string;
};

type StreamInfo = { manifestUrl: string | null; widevineLicenseUrl: string | null };

/**
 * Cape Digital's content is served as MPEG-DASH (.mpd), and all of it observed so far is
 * Widevine/PlayReady DRM-protected — a bare <video src> can neither parse DASH nor decrypt it.
 * This wraps a native <video>, resolves mediaId -> {manifest, license} via the local proxy route,
 * and drives dash.js with the Widevine license server wired in via setProtectionData. Falls back
 * to a plain <video src> for any non-DASH src.
 */
const DashVideo = forwardRef<HTMLVideoElement, DashVideoProps>(function DashVideo(
  { mediaId, src, autoPlay, ...rest },
  forwardedRef,
) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [resolved, setResolved] = useState<StreamInfo | null>(null);

  useEffect(() => {
    setResolved(null);
    if (!mediaId) return;
    let cancelled = false;
    fetch(`/api/document/videos/${mediaId}/stream-url`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: StreamInfo | null) => {
        if (!cancelled && data) setResolved(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mediaId]);

  const playUrl = resolved?.manifestUrl || src || "";
  const isDash = playUrl.endsWith(".mpd");
  const widevineLicenseUrl = resolved?.widevineLicenseUrl;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isDash || !playUrl) return;

    let player: MediaPlayerClass | undefined;
    let cancelled = false;

    // dashjs touches `window` at module load time, so it must only ever be imported
    // client-side — a static top-level import breaks SSR.
    import("dashjs").then(({ MediaPlayer }) => {
      if (cancelled) return;
      player = MediaPlayer().create();
      if (widevineLicenseUrl) {
        player.setProtectionData({ "com.widevine.alpha": { serverURL: widevineLicenseUrl } });
      }
      player.initialize(video, playUrl, Boolean(autoPlay));
    });

    return () => {
      cancelled = true;
      player?.reset();
    };
  }, [playUrl, isDash, autoPlay, widevineLicenseUrl]);

  return (
    <video
      ref={(el) => {
        videoRef.current = el;
        if (typeof forwardedRef === "function") forwardedRef(el);
        else if (forwardedRef) forwardedRef.current = el;
      }}
      src={isDash ? undefined : playUrl || undefined}
      autoPlay={autoPlay}
      {...rest}
    />
  );
});

export default DashVideo;
