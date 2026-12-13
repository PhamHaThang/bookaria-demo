import { ArrowUpRight, Check, Copy, Download, Layers, Play, ScanLine } from 'lucide-react';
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

                <section
                    aria-labelledby="try-bookaria-heading"
                    className="mx-auto w-full max-w-[1180px] border-border border-t px-4 py-12 sm:px-8 sm:py-16"
                >
                    <div className="rounded-2xl border border-border bg-muted/50 p-6 sm:rounded-3xl sm:p-8">
                        <div className="max-w-2xl space-y-2">
                            <p className="m-0 font-medium text-muted-foreground text-xs uppercase tracking-wider">
                                Trải nghiệm thực tế
                            </p>
                            <h2
                                id="try-bookaria-heading"
                                className="m-0 font-semibold text-foreground text-xl tracking-tight sm:text-2xl"
                            >
                                Dùng thử hệ thống Bookaria ngay
                            </h2>
                            <p className="m-0 text-muted-foreground text-sm leading-relaxed">
                                Chọn Bookaria Studio để biên soạn sách 3D và tạo kịch bản Boki, hoặc
                                mở Bookaria Viewer để quét marker AR trực tiếp trên trình duyệt.
                            </p>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {[
                                {
                                    key: 'studio',
                                    title: 'Bookaria Studio',
                                    description:
                                        'Dàn cảnh 3D từ PDF, thiết lập tương tác AI Boki và xuất bản mã QR.',
                                    cta: 'Mở Bookaria Studio',
                                    href: config.studioUrl,
                                    Icon: Layers,
                                    primary: true,
                                },
                                {
                                    key: 'viewer',
                                    title: 'Bookaria Viewer',
                                    description:
                                        'Quét camera AR theo trang sách và xem mô hình 3D trực tuyến.',
                                    cta: 'Mở Bookaria Viewer',
                                    href: config.viewerUrl,
                                    Icon: ScanLine,
                                    primary: false,
                                },
                            ].map(({ key, title, description, cta, href, Icon, primary }) => {
                                const host = href.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
                                return (
                                    <a
                                        key={key}
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group flex flex-col justify-between gap-5 rounded-2xl border border-border bg-surface p-5 text-foreground no-underline transition-colors duration-150 hover:border-foreground/25 hover:bg-hover/40 motion-reduce:transition-none sm:p-6"
                                    >
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="inline-flex size-9 items-center justify-center rounded-[var(--radius-control)] border border-border bg-muted text-foreground">
                                                    <Icon className="size-4" aria-hidden="true" />
                                                </span>
                                                <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-mono text-muted-foreground text-xs">
                                                    {host}
                                                </span>
                                            </div>
                                            <div className="space-y-1.5">
                                                <h3 className="m-0 font-semibold text-base text-foreground">
                                                    {title}
                                                </h3>
                                                <p className="m-0 text-muted-foreground text-sm leading-relaxed">
                                                    {description}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="pt-1">
                                            <span
                                                className={cn(
                                                    'inline-flex min-h-10 w-full items-center justify-between gap-2 rounded-[var(--radius-control)] border px-4 py-2 font-medium text-sm transition-colors duration-150 motion-reduce:transition-none',
                                                    primary
                                                        ? 'border-primary bg-primary text-primary-foreground shadow-[var(--shadow-button)] group-hover:bg-primary-hover'
                                                        : 'border-[var(--border-button)] bg-secondary text-secondary-foreground group-hover:bg-secondary-hover',
                                                )}
                                            >
                                                <span>{cta}</span>
                                                <ArrowUpRight
                                                    className="size-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                        </div>
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </section>
            </main>

            <DemoFooter studioUrl={config.studioUrl} />
        </div>
    );
}
