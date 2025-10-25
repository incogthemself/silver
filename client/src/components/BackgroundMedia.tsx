import { useEffect, useRef } from "react";

interface BackgroundMediaProps {
  videoUrl?: string | null;
  videoMuted?: boolean;
  audioUrl?: string | null;
  volume?: number;
  audioAutoplay?: boolean;
}

export function BackgroundMedia({ videoUrl, videoMuted = true, audioUrl, volume = 0.5, audioAutoplay = false }: BackgroundMediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = volume === 0;
      videoRef.current.play().catch(() => {});
    }
  }, [videoUrl, volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      if (volume > 0 && audioAutoplay) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [volume, audioUrl, audioAutoplay]);

  return (
    <>
      {videoUrl ? (
        <div className="fixed inset-0 z-0 w-screen h-screen overflow-hidden flex items-center justify-center">
          <video
            ref={videoRef}
            src={videoUrl}
            className="min-w-full min-h-full w-auto h-auto object-cover absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{
              maxWidth: 'none',
            }}
            autoPlay
            loop
            muted
            playsInline
            data-testid="video-background"
          />
        </div>
      ) : (
        <div className="fixed inset-0 z-0 w-screen h-screen bg-black" data-testid="background-default" />
      )}

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          loop
          data-testid="audio-background"
        />
      )}
    </>
  );
}
