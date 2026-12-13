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
    posterUrl: string;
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
    posterUrl: '',
    updatedLabel: 'Phiên bản trình diễn mới nhất',
    durationLabel: '',
    studioUrl: 'https://bookaria.id.vn',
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

function sanitizeString(value: unknown, fallback: string): string {
    return typeof value === 'string' && value.trim() ? value.trim() : fallback;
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

    const envVideo = import.meta.env.VITE_DEMO_VIDEO_URL;
    const envPoster = import.meta.env.VITE_DEMO_POSTER_URL;
    const envTitle = import.meta.env.VITE_DEMO_TITLE;
    const envSubtitle = import.meta.env.VITE_DEMO_SUBTITLE;
    const envStudio = import.meta.env.VITE_STUDIO_URL;
    const envViewer = import.meta.env.VITE_VIEWER_URL;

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
        title: sanitizeString(envTitle, sanitizeString(raw.title, DEFAULT_DEMO_CONFIG.title)),
        subtitle: sanitizeString(
            envSubtitle,
            sanitizeString(raw.subtitle, DEFAULT_DEMO_CONFIG.subtitle),
        ),
        videoUrl: sanitizeString(
            envVideo,
            typeof raw.videoUrl === 'string' ? raw.videoUrl.trim() : '',
        ),
        posterUrl: sanitizeString(
            envPoster,
            typeof raw.posterUrl === 'string' ? raw.posterUrl.trim() : '',
        ),
        updatedLabel: sanitizeString(raw.updatedLabel, DEFAULT_DEMO_CONFIG.updatedLabel),
        durationLabel:
            typeof raw.durationLabel === 'string'
                ? raw.durationLabel.trim()
                : DEFAULT_DEMO_CONFIG.durationLabel,
        studioUrl: sanitizeString(
            envStudio,
            sanitizeString(raw.studioUrl, DEFAULT_DEMO_CONFIG.studioUrl),
        ),
        viewerUrl: sanitizeString(
            envViewer,
            sanitizeString(raw.viewerUrl, DEFAULT_DEMO_CONFIG.viewerUrl),
        ),
        chapters,
    };
}
