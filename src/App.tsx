import { Check, Copy, Download } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DemoFooter } from '@/components/DemoFooter';
import { DemoHeader } from '@/components/DemoHeader';
import { DemoVideoPlayer } from '@/components/DemoVideoPlayer';
import { cn } from '@/lib/cn';
import {
    DEFAULT_DEMO_CONFIG,
    type DemoConfig,
    loadDemoConfig,
    resolveThemedMedia,
} from '@/lib/demo-config';
import { formatTimestamp, parseVideoSource } from '@/lib/video-source';
import { useTheme } from '@/shared/theme/ThemeProvider';

export function App() {
    const { theme } = useTheme();
    const [config, setConfig] = useState<DemoConfig>(DEFAULT_DEMO_CONFIG);
    const [copied, setCopied] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [seekSignal, setSeekSignal] = useState<{ timeSec: number; nonce: number } | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const controller = new AbortController();
        void loadDemoConfig(controller.signal).then((loaded) => {
            if (!controller.signal.aborted) {
                setConfig(loaded);
                document.title = `${loaded.title} — Bookaria Demo`;
            }
        });
        return () => controller.abort();
    }, []);

    const { videoUrl, posterUrl, hasDualThemeVideos } = resolveThemedMedia(config, theme);
    const parsedSource = parseVideoSource(videoUrl);
    const supportsChapterSeek = parsedSource.kind === 'direct' || parsedSource.kind === 'youtube';

    const activeChapterId = (() => {
        if (!config.chapters.length) return null;
        if (parsedSource.kind !== 'direct') return config.chapters[0]?.id ?? null;
        let matched = config.chapters[0];
        for (const chapter of config.chapters) {
            if (currentTime + 0.5 >= chapter.timeSec) matched = chapter;
        }
        return matched?.id ?? null;
    })();

    async function copyShareLink() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2400);
        } catch {
            setCopied(false);
        }
    }

    function jumpToChapter(timeSec: number) {
        setSeekSignal((prev) => ({ timeSec, nonce: (prev?.nonce ?? 0) + 1 }));
        document
            .getElementById('video-stage')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return (
        <div id="top" className="flex min-h-dvh flex-col bg-background text-foreground">
            <DemoHeader studioUrl={config.studioUrl} viewerUrl={config.viewerUrl} />

            <main className="flex-1">
                <section className="mx-auto w-full max-w-[1328px] px-4 pt-6 pb-12 sm:px-8 sm:pt-10 sm:pb-16">
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                            <div className="max-w-3xl space-y-2.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] bg-muted px-2.5 py-1 font-medium text-foreground text-xs">
                                        <span
                                            aria-hidden="true"
                                            className="size-1.5 rounded-full bg-[var(--action-highlight)]"
                                        />
                                        {config.badge}
                                    </span>
                                    <span className="text-muted-foreground text-xs">
                                        {config.updatedLabel}
                                        {config.durationLabel ? ` · ${config.durationLabel}` : ''}
                                        {hasDualThemeVideos
                                            ? theme === 'dark'
                                                ? ' · Bản giao diện Tối'
                                                : ' · Bản giao diện Sáng'
                                            : ''}
                                    </span>
                                </div>
                                <h1 className="m-0 text-balance font-semibold text-2xl text-foreground tracking-[-0.03em] sm:text-4xl">
                                    {config.title}
                                </h1>
                                <p className="m-0 text-pretty text-muted-foreground text-sm leading-relaxed sm:text-base">
                                    {config.subtitle}
                                </p>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => void copyShareLink()}
                                    className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border-button)] bg-[var(--action-outline)] px-3.5 py-2 font-medium text-foreground text-sm transition-colors duration-150 hover:bg-[var(--action-outline-hover)] motion-reduce:transition-none"
                                >
                                    {copied ? (
                                        <Check
                                            className="size-4 text-[var(--status-success-text)]"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Copy
                                            className="size-4 text-muted-foreground"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {copied ? 'Đã sao chép link' : 'Sao chép link'}
                                </button>
                                {parsedSource.kind === 'direct' && (
                                    <a
                                        href={parsedSource.src}
                                        download="bookaria-demo.mp4"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border-button)] bg-secondary px-3.5 py-2 font-medium text-secondary-foreground text-sm no-underline transition-colors duration-150 hover:bg-secondary-hover motion-reduce:transition-none"
                                    >
                                        <Download className="size-4" aria-hidden="true" />
                                        Tải video
                                    </a>
                                )}
                            </div>
                        </div>

                        <div
                            className={cn(
                                'grid grid-cols-1 items-start gap-5 lg:gap-6',
                                config.chapters.length > 0 &&
                                    'lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_300px]',
                            )}
                        >
                            <div className="min-w-0 space-y-3">
                                <div id="video-stage">
                                    <DemoVideoPlayer
                                        videoUrl={videoUrl}
                                        posterUrl={posterUrl}
                                        title={config.title}
                                        videoRef={videoRef}
                                        seekSignal={seekSignal}
                                        onTimeUpdate={setCurrentTime}
                                    />
                                </div>

                                {parsedSource.kind === 'direct' && (
                                    <p className="m-0 hidden text-muted-foreground text-xs sm:block">
                                        Phím tắt:{' '}
                                        <kbd className="rounded bg-muted px-1.5 py-0.5 text-[11px]">
                                            Space
                                        </kbd>{' '}
                                        phát/tạm dừng ·{' '}
                                        <kbd className="rounded bg-muted px-1.5 py-0.5 text-[11px]">
                                            ←
                                        </kbd>{' '}
                                        <kbd className="rounded bg-muted px-1.5 py-0.5 text-[11px]">
                                            →
                                        </kbd>{' '}
                                        tua 5 giây ·{' '}
                                        <kbd className="rounded bg-muted px-1.5 py-0.5 text-[11px]">
                                            F
                                        </kbd>{' '}
                                        toàn màn hình
                                    </p>
                                )}
                            </div>

                            {config.chapters.length > 0 && (
                                <aside aria-label="Nội dung trong video" className="min-w-0">
                                    <div className="flex flex-col gap-0.5 lg:max-h-[520px] lg:overflow-y-auto">
                                        {config.chapters.map((chapter) => {
                                            const active =
                                                chapter.id === activeChapterId &&
                                                parsedSource.kind === 'direct';
                                            const content = (
                                                <>
                                                    <span className="w-10 shrink-0 text-muted-foreground text-xs tabular-nums">
                                                        {formatTimestamp(chapter.timeSec)}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'min-w-0 flex-1 text-sm leading-snug',
                                                            active
                                                                ? 'font-semibold text-foreground'
                                                                : 'text-foreground/90',
                                                        )}
                                                    >
                                                        {chapter.title}
                                                    </span>
                                                </>
                                            );

                                            if (supportsChapterSeek) {
                                                return (
                                                    <button
                                                        key={chapter.id}
                                                        type="button"
                                                        title={chapter.description || undefined}
                                                        onClick={() =>
                                                            jumpToChapter(chapter.timeSec)
                                                        }
                                                        className={cn(
                                                            'flex w-full cursor-pointer items-baseline gap-3.5 rounded-lg px-3 py-2 text-left transition-colors duration-150 motion-reduce:transition-none',
                                                            active
                                                                ? 'bg-muted'
                                                                : 'hover:bg-muted/60',
                                                        )}
                                                    >
                                                        {content}
                                                    </button>
                                                );
                                            }

                                            return (
                                                <div
                                                    key={chapter.id}
                                                    title={chapter.description || undefined}
                                                    className="flex items-baseline gap-3.5 rounded-lg px-3 py-2"
                                                >
                                                    {content}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </aside>
                            )}
                        </div>
                    </div>
                </section>
            </main>

            <DemoFooter studioUrl={config.studioUrl} />
        </div>
    );
}
