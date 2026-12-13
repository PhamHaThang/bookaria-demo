import { AlertCircle, Film, Play, RotateCcw } from 'lucide-react';
import { type RefObject, useEffect, useRef, useState } from 'react';
import { buildYouTubeEmbedUrl, parseVideoSource } from '@/lib/video-source';

interface DemoVideoPlayerProps {
    videoUrl: string;
    posterUrl?: string;
    title: string;
    videoRef: RefObject<HTMLVideoElement | null>;
    seekSignal: { timeSec: number; nonce: number } | null;
    onTimeUpdate?: (currentTime: number) => void;
}

export function DemoVideoPlayer({
    videoUrl,
    posterUrl,
    title,
    videoRef,
    seekSignal,
    onTimeUpdate,
}: DemoVideoPlayerProps) {
    const parsed = parseVideoSource(videoUrl);
    const [loadFailed, setLoadFailed] = useState(false);
    const [retryKey, setRetryKey] = useState(0);
    const [youtubeStart, setYoutubeStart] = useState(0);
    const playbackSnapshot = useRef({ src: '', time: 0, playing: false });
    const pendingRestore = useRef<{ time: number; playing: boolean } | null>(null);

    const directSrc = parsed.kind === 'direct' ? parsed.src : '';
    const prevUrlRef = useRef(videoUrl);
    if (prevUrlRef.current !== videoUrl) {
        prevUrlRef.current = videoUrl;
        if (loadFailed) setLoadFailed(false);
        if (youtubeStart !== 0) setYoutubeStart(0);
    }
    if (directSrc && playbackSnapshot.current.src !== directSrc) {
        const liveTime = videoRef.current?.currentTime ?? 0;
        const livePlaying = videoRef.current ? !videoRef.current.paused : false;
        const savedTime = liveTime > 0 ? liveTime : playbackSnapshot.current.time;
        const savedPlaying = liveTime > 0 ? livePlaying : playbackSnapshot.current.playing;
        if (playbackSnapshot.current.src && savedTime > 0) {
            pendingRestore.current = {
                time: savedTime,
                playing: savedPlaying,
            };
        }
        playbackSnapshot.current.src = directSrc;
    } else if (!directSrc) {
        playbackSnapshot.current = { src: '', time: 0, playing: false };
        pendingRestore.current = null;
    }

    useEffect(() => {
        if (!seekSignal) return;
        if (parsed.kind === 'direct' && videoRef.current) {
            videoRef.current.currentTime = seekSignal.timeSec;
            playbackSnapshot.current.time = seekSignal.timeSec;
            void videoRef.current.play().catch(() => {});
        } else if (parsed.kind === 'youtube') {
            setYoutubeStart(seekSignal.timeSec);
        }
    }, [seekSignal, parsed.kind, videoRef]);

    useEffect(() => {
        if (parsed.kind !== 'direct') return;
        const onKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(target.tagName)) {
                return;
            }
            const video = videoRef.current;
            if (!video) return;
            if (event.code === 'Space' || event.key.toLowerCase() === 'k') {
                event.preventDefault();
                if (video.paused) void video.play().catch(() => {});
                else video.pause();
            } else if (event.key.toLowerCase() === 'm') {
                video.muted = !video.muted;
            } else if (event.key.toLowerCase() === 'f') {
                if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
                else void video.requestFullscreen().catch(() => {});
            } else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'l') {
                video.currentTime = Math.min(
                    video.duration || video.currentTime + 5,
                    video.currentTime + 5,
                );
            } else if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'j') {
                video.currentTime = Math.max(0, video.currentTime - 5);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [parsed.kind, videoRef]);

    if (parsed.kind === 'empty') {
        return (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-muted p-6 text-center sm:rounded-3xl sm:p-10">
                <div className="grid size-14 place-items-center rounded-2xl border border-border bg-surface text-foreground shadow-xs">
                    <Film className="size-6" aria-hidden="true" />
                </div>
                <div className="max-w-lg space-y-2">
                    <h2 className="m-0 font-semibold text-foreground text-lg sm:text-xl">
                        Chưa gắn liên kết video demo
                    </h2>
                    <p className="m-0 text-muted-foreground text-sm leading-relaxed">
                        Thêm{' '}
                        <code className="rounded bg-surface px-1.5 py-0.5 text-foreground text-xs">
                            VITE_DEMO_VIDEO_URL_LIGHT
                        </code>{' '}
                        /{' '}
                        <code className="rounded bg-surface px-1.5 py-0.5 text-foreground text-xs">
                            VITE_DEMO_VIDEO_URL_DARK
                        </code>{' '}
                        (hoặc{' '}
                        <code className="rounded bg-surface px-1.5 py-0.5 text-foreground text-xs">
                            VITE_DEMO_VIDEO_URL
                        </code>
                        ) trên Vercel hoặc sửa{' '}
                        <code className="rounded bg-surface px-1.5 py-0.5 text-foreground text-xs">
                            public/demo-config.json
                        </code>
                        .
                    </p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-muted-foreground text-xs">
                    <Play className="size-3.5 text-foreground" aria-hidden="true" />
                    Hỗ trợ riêng từng video cho theme Sáng / Tối · MP4, YouTube, Vimeo &amp; Drive
                </div>
            </div>
        );
    }

    if (parsed.kind === 'invalid') {
        return (
            <div
                role="alert"
                className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-danger p-6 text-center text-danger-foreground sm:rounded-3xl"
            >
                <AlertCircle className="size-7" aria-hidden="true" />
                <p className="m-0 font-medium text-sm">{parsed.reason}</p>
            </div>
        );
    }

    if (parsed.kind === 'direct') {
        if (loadFailed) {
            return (
                <div
                    role="alert"
                    className="flex aspect-video w-full flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-muted p-6 text-center sm:rounded-3xl"
                >
                    <AlertCircle className="size-7 text-danger-foreground" aria-hidden="true" />
                    <div className="space-y-1">
                        <p className="m-0 font-medium text-foreground text-sm">
                            Không tải được tệp video demo.
                        </p>
                        <p className="m-0 text-muted-foreground text-xs">
                            Kiểm tra lại kết nối mạng hoặc đường dẫn tệp video.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setLoadFailed(false);
                            setRetryKey((k) => k + 1);
                        }}
                        className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border-button)] bg-surface px-4 py-2 font-medium text-foreground text-sm transition-colors hover:bg-hover motion-reduce:transition-none"
                    >
                        <RotateCcw className="size-4" aria-hidden="true" />
                        Thử tải lại
                    </button>
                </div>
            );
        }

        return (
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-[#0f0f0f] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.28)] sm:rounded-3xl">
                {/* biome-ignore lint/a11y/useMediaCaption: Demo screencast includes self-contained narration/visual callouts. */}
                <video
                    key={retryKey}
                    ref={videoRef}
                    src={parsed.src}
                    poster={posterUrl || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={title}
                    onError={() => setLoadFailed(true)}
                    onLoadedMetadata={(event) => {
                        const restore = pendingRestore.current;
                        if (!restore) return;
                        pendingRestore.current = null;
                        const video = event.currentTarget;
                        const clamped = Number.isFinite(video.duration)
                            ? Math.min(restore.time, Math.max(0, video.duration - 0.1))
                            : restore.time;
                        video.currentTime = clamped;
                        if (restore.playing) {
                            void video.play().catch(() => {});
                        }
                    }}
                    onPlay={() => {
                        playbackSnapshot.current.playing = true;
                    }}
                    onPause={() => {
                        playbackSnapshot.current.playing = false;
                    }}
                    onSeeked={(event) => {
                        playbackSnapshot.current.time = event.currentTarget.currentTime;
                    }}
                    onTimeUpdate={(event) => {
                        const t = event.currentTarget.currentTime;
                        playbackSnapshot.current.time = t;
                        onTimeUpdate?.(t);
                    }}
                    className="block size-full bg-[#0f0f0f] object-contain"
                />
            </div>
        );
    }

    const iframeSrc =
        parsed.kind === 'youtube' && youtubeStart > 0
            ? buildYouTubeEmbedUrl(parsed.id, youtubeStart, true)
            : parsed.embedUrl;

    return (
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-[#0f0f0f] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.28)] sm:rounded-3xl">
            <iframe
                key={iframeSrc}
                src={iframeSrc}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="block size-full border-0"
            />
        </div>
    );
}
