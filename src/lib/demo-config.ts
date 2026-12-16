export type ThemeKind = 'light' | 'dark';

export interface DemoChapter {
    id: string;
    title: string;
    description: string;
    timeSec: number;
}

export interface DemoConfig {
    badge: string;
    title: string;
    subtitle: string;
    videoUrl: string;
    videoUrlLight: string;
    videoUrlDark: string;
    posterUrl: string;
    posterUrlLight: string;
    posterUrlDark: string;
    updatedLabel: string;
    durationLabel: string;
    studioUrl: string;
    viewerUrl: string;
    chapters: DemoChapter[];
}

export const DEFAULT_DEMO_CONFIG: DemoConfig = {
    badge: 'Video Demo',
    title: 'Bookaria — Trải nghiệm sách tương tác',
    subtitle:
        'Khám phá tổng quan quá trình biên soạn nội dung 3D và trải nghiệm sách tương tác AR trực tiếp trên trình duyệt.',
    videoUrl: '',
    videoUrlLight: '',
    videoUrlDark: '',
    posterUrl: '',
    posterUrlLight: '',
    posterUrlDark: '',
    updatedLabel: 'Phiên bản mới nhất',
    durationLabel: '',
    studioUrl: 'https://studio.bookaria.id.vn',
    viewerUrl: 'https://viewer.bookaria.id.vn',
    chapters: [],
};

function sanitizeString(value: unknown, fallback = ''): string {
    return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

export const DEFAULT_DEMO_POSTERS: Record<ThemeKind, string> = {
    light: '/brand/demo-poster-light.svg',
    dark: '/brand/demo-poster-dark.svg',
};

export function resolvePosterUrl(posterUrl: string | undefined, theme: ThemeKind): string {
    return sanitizeString(posterUrl, DEFAULT_DEMO_POSTERS[theme]);
}

export function resolveThemedMedia(
    config: Pick<
        DemoConfig,
        | 'videoUrl'
        | 'videoUrlLight'
        | 'videoUrlDark'
        | 'posterUrl'
        | 'posterUrlLight'
        | 'posterUrlDark'
    >,
    theme: ThemeKind,
) {
    const lightVideo = config.videoUrlLight || config.videoUrl;
    const darkVideo = config.videoUrlDark || config.videoUrl;
    const videoUrl = theme === 'dark' ? darkVideo || lightVideo : lightVideo || darkVideo;

    const lightPoster = config.posterUrlLight || config.posterUrl;
    const darkPoster = config.posterUrlDark || config.posterUrl;
    const posterUrl = theme === 'dark' ? darkPoster || lightPoster : lightPoster || darkPoster;

    const hasDualThemeVideos = Boolean(lightVideo && darkVideo && lightVideo !== darkVideo);

    return { videoUrl, posterUrl, hasDualThemeVideos };
}

export function resolveChapters(rawChapters: unknown, hasVideo: boolean): DemoChapter[] {
    if (!hasVideo || !Array.isArray(rawChapters)) return [];
    return rawChapters.filter(
        (c): c is DemoChapter =>
            Boolean(c) &&
            typeof c.id === 'string' &&
            typeof c.title === 'string' &&
            typeof c.description === 'string' &&
            typeof c.timeSec === 'number' &&
            Number.isFinite(c.timeSec) &&
            c.timeSec >= 0,
    );
}

export async function loadDemoConfig(signal?: AbortSignal): Promise<DemoConfig> {
    let raw: Partial<DemoConfig> = {};
    try {
        const res = await fetch('/demo-config.json', {
            cache: 'no-store',
            signal,
        });
        if (res.ok) {
            raw = (await res.json()) as Partial<DemoConfig>;
        }
    } catch {
        /* Fallback cleanly to defaults + environment overrides. */
    }

    const env = import.meta.env;
    const videoUrl = sanitizeString(env.VITE_DEMO_VIDEO_URL, sanitizeString(raw.videoUrl));
    const videoUrlLight = sanitizeString(
        env.VITE_DEMO_VIDEO_URL_LIGHT,
        sanitizeString(raw.videoUrlLight),
    );
    const videoUrlDark = sanitizeString(
        env.VITE_DEMO_VIDEO_URL_DARK,
        sanitizeString(raw.videoUrlDark),
    );
    const hasVideo = Boolean(videoUrl || videoUrlLight || videoUrlDark);
    const chapters = resolveChapters(raw.chapters, hasVideo);

    return {
        badge: sanitizeString(raw.badge, DEFAULT_DEMO_CONFIG.badge),
        title: sanitizeString(
            env.VITE_DEMO_TITLE,
            sanitizeString(raw.title, DEFAULT_DEMO_CONFIG.title),
        ),
        subtitle: sanitizeString(
            env.VITE_DEMO_SUBTITLE,
            sanitizeString(raw.subtitle, DEFAULT_DEMO_CONFIG.subtitle),
        ),
        videoUrl,
        videoUrlLight,
        videoUrlDark,
        posterUrl: sanitizeString(env.VITE_DEMO_POSTER_URL, sanitizeString(raw.posterUrl)),
        posterUrlLight: sanitizeString(
            env.VITE_DEMO_POSTER_URL_LIGHT,
            sanitizeString(raw.posterUrlLight),
        ),
        posterUrlDark: sanitizeString(
            env.VITE_DEMO_POSTER_URL_DARK,
            sanitizeString(raw.posterUrlDark),
        ),
        updatedLabel: sanitizeString(raw.updatedLabel, DEFAULT_DEMO_CONFIG.updatedLabel),
        durationLabel: sanitizeString(raw.durationLabel, DEFAULT_DEMO_CONFIG.durationLabel),
        studioUrl: sanitizeString(
            env.VITE_STUDIO_URL,
            sanitizeString(raw.studioUrl, DEFAULT_DEMO_CONFIG.studioUrl),
        ),
        viewerUrl: sanitizeString(
            env.VITE_VIEWER_URL,
            sanitizeString(raw.viewerUrl, DEFAULT_DEMO_CONFIG.viewerUrl),
        ),
        chapters,
    };
}
