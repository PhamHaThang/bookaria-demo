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
    title: 'Nền tảng biên soạn và trải nghiệm sách tương tác AR & AI',
    subtitle:
        'Theo dõi toàn bộ quy trình từ nhập PDF, dàn cảnh 3D không cần viết mã, tạo giọng đọc & luồng tương tác AI Boki, xuất bản QR đến quét AR trực tiếp trên điện thoại.',
    videoUrl: '',
    videoUrlLight: '',
    videoUrlDark: '',
    posterUrl: '',
    posterUrlLight: '',
    posterUrlDark: '',
    updatedLabel: 'Phiên bản trình diễn mới nhất',
    durationLabel: '',
    studioUrl: 'https://studio.bookaria.id.vn',
    viewerUrl: 'https://viewer.bookaria.id.vn',
    chapters: [
        {
            id: 'overview',
            title: 'Khám phá nền tảng & Thư viện 3D',
            description:
                'Giao diện trang chủ, thư viện sách mẫu, mô hình 3D và môi trường ánh sáng.',
            timeSec: 0,
        },
        {
            id: 'assets-ai',
            title: 'Tải tài nguyên, AI 3D & Giọng đọc TTS',
            description:
                'Nhập GLB/PNG, tích hợp Sketchfab, sinh mô hình 3D từ ảnh và tạo thuyết minh.',
            timeSec: 45,
        },
        {
            id: 'editor-3d',
            title: 'Biên soạn sách từ PDF trong 3D Editor',
            description:
                'Chọn trang PDF làm nền, đặt mô hình 3D, văn bản nổi và điểm chạm trực quan.',
            timeSec: 95,
        },
        {
            id: 'boki-interactions',
            title: 'Luồng tương tác & Trợ lý AI Boki',
            description: 'Thiết lập kịch bản kéo thả và tự động sinh tương tác với trợ lý Boki.',
            timeSec: 150,
        },
        {
            id: 'publish-print',
            title: 'Cấu hình Marker AR, Xuất bản QR & In PDF',
            description:
                'Đặt vị trí QR bìa, xuất bản liên kết công khai, tải Sách PDF hoặc Tờ marker.',
            timeSec: 195,
        },
        {
            id: 'mobile-ar',
            title: 'Quét sách AR & Đọc 3D trên di động',
            description: 'Quét camera trực tiếp trên trình duyệt không cần cài ứng dụng.',
            timeSec: 235,
        },
    ],
};

function sanitizeString(value: unknown, fallback = ''): string {
    return typeof value === 'string' && value.trim() ? value.trim() : fallback;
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

export async function loadDemoConfig(signal?: AbortSignal): Promise<DemoConfig> {
    let raw: Partial<DemoConfig> = {};
    try {
        const res = await fetch('/demo-config.json', { cache: 'no-store', signal });
        if (res.ok) {
            raw = (await res.json()) as Partial<DemoConfig>;
        }
    } catch {
        /* Fallback cleanly to defaults + environment overrides. */
    }

    const env = import.meta.env;
    const chapters = Array.isArray(raw.chapters)
        ? raw.chapters.filter(
              (c): c is DemoChapter =>
                  Boolean(c) &&
                  typeof c.id === 'string' &&
                  typeof c.title === 'string' &&
                  typeof c.description === 'string' &&
                  typeof c.timeSec === 'number' &&
                  Number.isFinite(c.timeSec) &&
                  c.timeSec >= 0,
          )
        : DEFAULT_DEMO_CONFIG.chapters;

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
        videoUrl: sanitizeString(env.VITE_DEMO_VIDEO_URL, sanitizeString(raw.videoUrl)),
        videoUrlLight: sanitizeString(
            env.VITE_DEMO_VIDEO_URL_LIGHT,
            sanitizeString(raw.videoUrlLight),
        ),
        videoUrlDark: sanitizeString(
            env.VITE_DEMO_VIDEO_URL_DARK,
            sanitizeString(raw.videoUrlDark),
        ),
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
