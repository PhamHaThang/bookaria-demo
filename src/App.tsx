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
                <section className="mx-auto w-full max-w-[1328px] px-4 pt-6 pb-8 sm:px-8 sm:pt-10 sm:pb-10">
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
                                    'lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]',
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
                                <aside
                                    aria-labelledby="chapters-heading"
                                    className="rounded-2xl bg-muted/60 p-3.5 sm:p-4"
                                >
                                    <div className="mb-2.5 flex items-baseline justify-between gap-2 px-1">
                                        <h2
                                            id="chapters-heading"
                                            className="m-0 font-semibold text-foreground text-sm"
                                        >
                                            Nội dung trong video
                                        </h2>
                                        {supportsChapterSeek && (
                                            <span className="text-[11px] text-muted-foreground">
                                                Nhấn để tua nhanh
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        {config.chapters.map((chapter, index) => {
                                            const active =
                                                chapter.id === activeChapterId &&
                                                parsedSource.kind === 'direct';
                                            const content = (
                                                <>
                                                    <div className="flex items-start justify-between gap-2.5">
                                                        <div className="flex min-w-0 items-baseline gap-2">
                                                            <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                                                                {String(index + 1).padStart(2, '0')}
                                                            </span>
                                                            <h3 className="m-0 font-medium text-foreground text-xs leading-snug sm:text-[13px]">
                                                                {chapter.title}
                                                            </h3>
                                                        </div>
                                                        <span
                                                            className={cn(
                                                                'inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-sm)] px-1.5 py-0.5 font-mono text-[11px] tabular-nums',
                                                                active
                                                                    ? 'bg-primary text-primary-foreground'
                                                                    : 'bg-background/70 text-muted-foreground',
                                                            )}
                                                        >
                                                            <Play
                                                                className="size-2.5"
                                                                aria-hidden="true"
                                                            />
                                                            {formatTimestamp(chapter.timeSec)}
                                                        </span>
                                                    </div>
                                                    <p className="m-0 mt-1 line-clamp-2 pl-6 text-muted-foreground text-xs leading-relaxed">
                                                        {chapter.description}
                                                    </p>
                                                </>
                                            );

                                            if (supportsChapterSeek) {
                                                return (
                                                    <button
                                                        key={chapter.id}
                                                        type="button"
                                                        onClick={() =>
                                                            jumpToChapter(chapter.timeSec)
                                                        }
                                                        className={cn(
                                                            'w-full cursor-pointer rounded-xl px-3 py-2.5 text-left transition-colors duration-150 motion-reduce:transition-none',
                                                            active
                                                                ? 'bg-background shadow-xs'
                                                                : 'hover:bg-background/60',
                                                        )}
                                                    >
                                                        {content}
                                                    </button>
                                                );
                                            }

                                            return (
                                                <div
                                                    key={chapter.id}
                                                    className="rounded-xl px-3 py-2.5"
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

                <section
                    aria-label="Liên kết hệ thống Bookaria"
                    className="mx-auto w-full max-w-[1328px] px-4 pb-12 sm:px-8 sm:pb-16"
                >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <a
                            href={config.studioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between gap-4 rounded-2xl bg-primary px-6 py-5 text-primary-foreground no-underline shadow-[var(--shadow-button)] transition-colors duration-150 hover:bg-primary-hover motion-reduce:transition-none"
                        >
                            <div className="min-w-0 space-y-1">
                                <span className="block font-mono text-primary-foreground/70 text-xs">
                                    {config.studioUrl
                                        .replace(/^https?:\/\//, '')
                                        .replace(/\/.*$/, '')}
                                </span>
                                <span className="block font-semibold text-base sm:text-lg">
                                    Mở Bookaria Studio
                                </span>
                                <span className="block text-primary-foreground/80 text-xs sm:text-sm">
                                    Biên soạn sách 3D, kịch bản AI Boki và xuất bản mã QR
                                </span>
                            </div>
                            <span
                                aria-hidden="true"
                                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                            >
                                <ArrowUpRight className="size-5" />
                            </span>
                        </a>

                        <a
                            href={config.viewerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between gap-4 rounded-2xl bg-muted px-6 py-5 text-foreground no-underline transition-colors duration-150 hover:bg-hover motion-reduce:transition-none"
                        >
                            <div className="min-w-0 space-y-1">
                                <span className="block font-mono text-muted-foreground text-xs">
                                    {config.viewerUrl
                                        .replace(/^https?:\/\//, '')
                                        .replace(/\/.*$/, '')}
                                </span>
                                <span className="block font-semibold text-base sm:text-lg">
                                    Mở Bookaria Viewer
                                </span>
                                <span className="block text-muted-foreground text-xs sm:text-sm">
                                    Quét camera AR và đọc sách 3D trực tiếp trên trình duyệt
                                </span>
                            </div>
                            <span
                                aria-hidden="true"
                                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-background text-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                            >
                                <ArrowUpRight className="size-5" />
                            </span>
                        </a>
                    </div>
                </section>
            </main>

            <DemoFooter studioUrl={config.studioUrl} />
        </div>
    );
}
