import { ArrowUpRight, Check, Copy, Download, Play } from 'lucide-react';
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
                <section className="mx-auto w-full max-w-[1180px] px-4 pt-6 pb-12 sm:px-8 sm:pt-10 sm:pb-16">
                    <div className="flex flex-col gap-5 sm:gap-6">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                            <div className="max-w-3xl space-y-2.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-muted px-2.5 py-1 font-medium text-foreground text-xs">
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
                                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px]">
                                    Space
                                </kbd>{' '}
                                phát/tạm dừng ·{' '}
                                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px]">
                                    ←
                                </kbd>{' '}
                                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px]">
                                    →
                                </kbd>{' '}
                                tua 5 giây ·{' '}
                                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px]">
                                    F
                                </kbd>{' '}
                                toàn màn hình
                            </p>
                        )}
                    </div>
                </section>

                {config.chapters.length > 0 && (
                    <section
                        id="chapters"
                        aria-labelledby="chapters-heading"
                        className="mx-auto w-full max-w-[1180px] border-border border-t px-4 py-12 sm:px-8 sm:py-16"
                    >
                        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 sm:mb-8">
                            <h2
                                id="chapters-heading"
                                className="m-0 font-semibold text-foreground text-xl sm:text-2xl"
                            >
                                Nội dung trong video demo
                            </h2>
                            {supportsChapterSeek && (
                                <span className="text-muted-foreground text-xs">
                                    Nhấn vào từng mục để nhảy tới đúng phân đoạn
                                </span>
                            )}
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                            {config.chapters.map((chapter, index) => {
                                const active =
                                    chapter.id === activeChapterId &&
                                    parsedSource.kind === 'direct';
                                const content = (
                                    <>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-muted-foreground text-xs tabular-nums">
                                                {String(index + 1).padStart(2, '0')}
                                            </span>
                                            <span
                                                className={cn(
                                                    'inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-0.5 font-mono text-xs tabular-nums',
                                                    active
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'bg-muted text-muted-foreground',
                                                )}
                                            >
                                                <Play className="size-2.5" aria-hidden="true" />
                                                {formatTimestamp(chapter.timeSec)}
                                            </span>
                                        </div>
                                        <h3 className="m-0 mt-3 font-semibold text-base text-foreground">
                                            {chapter.title}
                                        </h3>
                                        <p className="m-0 mt-1.5 text-muted-foreground text-sm leading-relaxed">
                                            {chapter.description}
                                        </p>
                                    </>
                                );

                                if (supportsChapterSeek) {
                                    return (
                                        <button
                                            key={chapter.id}
                                            type="button"
                                            onClick={() => jumpToChapter(chapter.timeSec)}
                                            className={cn(
                                                'flex cursor-pointer flex-col rounded-2xl border p-5 text-left transition-colors duration-150 motion-reduce:transition-none',
                                                active
                                                    ? 'border-foreground/30 bg-muted/60'
                                                    : 'border-border bg-surface hover:border-foreground/20 hover:bg-hover/60',
                                            )}
                                        >
                                            {content}
                                        </button>
                                    );
                                }

                                return (
                                    <div
                                        key={chapter.id}
                                        className="flex flex-col rounded-2xl border border-border bg-surface p-5"
                                    >
                                        {content}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                <section className="mx-auto w-full max-w-[1180px] px-4 pb-12 sm:px-8 sm:pb-16">
                    <div className="grid grid-cols-1 gap-4 rounded-3xl border border-border bg-muted p-6 sm:grid-cols-2 sm:p-8">
                        <div className="space-y-2">
                            <p className="m-0 font-medium text-muted-foreground text-xs uppercase tracking-wider">
                                Trải nghiệm thực tế
                            </p>
                            <h2 className="m-0 font-semibold text-foreground text-xl">
                                Dùng thử hệ thống Bookaria ngay
                            </h2>
                            <p className="m-0 max-w-md text-muted-foreground text-sm leading-relaxed">
                                Mở trực tiếp Studio để biên soạn sách 3D hoặc quét thử sách mẫu trên
                                trình duyệt.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                            <a
                                href={config.viewerUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border-button)] bg-surface px-4 py-2.5 font-medium text-foreground text-sm no-underline transition-colors duration-150 hover:bg-hover motion-reduce:transition-none"
                            >
                                Mở Bookaria Viewer
                                <ArrowUpRight
                                    className="size-4 text-muted-foreground"
                                    aria-hidden="true"
                                />
                            </a>
                            <a
                                href={config.studioUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-primary bg-primary px-5 py-2.5 font-medium text-primary-foreground text-sm no-underline shadow-[var(--shadow-button)] transition-colors duration-150 hover:bg-primary-hover motion-reduce:transition-none"
                            >
                                Mở Bookaria Studio
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                </section>
            </main>

            <DemoFooter studioUrl={config.studioUrl} viewerUrl={config.viewerUrl} />
        </div>
    );
}
