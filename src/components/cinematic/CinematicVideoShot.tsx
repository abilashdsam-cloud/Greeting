"use client";

import { useEffect, useRef, useState } from "react";

interface CinematicVideoShotProps {
  videoSrc?: string;
  posterSrc: string;
  alt: string;
  isPlaying: boolean;
  /** Increment to force the video back to 0:00 (e.g. when user clicks Replay). */
  resetToken?: number;
  className?: string;
  /** Called with normalized 0..1 progress as the video plays. */
  onProgress?: (progress: number) => void;
  /** Called when the non-looping clip finishes so the shot timeline can advance. */
  onEnded?: () => void;
  /** Called if the video fails to load and falls back to `posterSrc`. */
  onFallback?: () => void;
}

/**
 * Reusable MP4/WebM animated video shot player.
 * When `videoSrc` is provided and loads cleanly, renders fluid animated video
 * synchronized with Play/Pause, Replay, and the scene timeline; otherwise
 * gracefully displays the high-resolution keyframe artwork.
 */
export function CinematicVideoShot({
  videoSrc,
  posterSrc,
  alt,
  isPlaying,
  resetToken = 0,
  className = "h-full w-full object-cover",
  onProgress,
  onEnded,
  onFallback,
}: CinematicVideoShotProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Reset error state whenever the source changes
  useEffect(() => {
    setVideoFailed(false);
  }, [videoSrc]);

  // Synchronize Play / Pause state with the actual HTMLVideoElement
  useEffect(() => {
    const el = videoRef.current;
    if (!el || videoFailed) return;
    if (isPlaying) {
      el.play().catch(() => {
        // Ignore transient autoplay/interruption promise rejections
      });
    } else {
      el.pause();
    }
  }, [isPlaying, videoSrc, videoFailed]);

  // Synchronize Replay / reset with the video's currentTime
  useEffect(() => {
    const el = videoRef.current;
    if (!el || videoFailed) return;
    el.currentTime = 0;
    if (isPlaying) {
      el.play().catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetToken, videoSrc]);

  if (videoSrc && !videoFailed) {
    return (
      <video
        ref={videoRef}
        src={videoSrc}
        poster={posterSrc}
        autoPlay={isPlaying}
        loop={!onEnded}
        muted
        playsInline
        preload="auto"
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (onProgress && el.duration && Number.isFinite(el.duration)) {
            onProgress(Math.min(1, el.currentTime / el.duration));
          }
        }}
        onEnded={() => {
          if (onEnded) onEnded();
        }}
        onError={() => {
          setVideoFailed(true);
          onFallback?.();
        }}
        className={className}
      />
    );
  }

  // Fallback high-res keyframe image
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={posterSrc} alt={alt} className={className} draggable={false} />;
}
