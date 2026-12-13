export type ParsedVideoSource =
    | { kind: 'empty' }
    | { kind: 'invalid'; reason: string }
    | { kind: 'direct'; src: string }
    | { kind: 'youtube'; id: string; embedUrl: string }
    | { kind: 'vimeo'; id: string; embedUrl: string }
    | { kind: 'gdrive'; id: string; embedUrl: string };

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID_RE = /^\d{5,14}$/;
const GDRIVE_ID_RE = /^[A-Za-z0-9_-]{10,100}$/;

function extractYouTubeId(url: URL): string | null {
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
        const candidate = url.pathname.split('/').filter(Boolean)[0] ?? '';
        return YOUTUBE_ID_RE.test(candidate) ? candidate : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        if (url.pathname === '/watch') {
            const v = url.searchParams.get('v') ?? '';
            return YOUTUBE_ID_RE.test(v) ? v : null;
        }
        const parts = url.pathname.split('/').filter(Boolean);
        if (['embed', 'shorts', 'live', 'v'].includes(parts[0] ?? '') && parts[1]) {
            return YOUTUBE_ID_RE.test(parts[1]) ? parts[1] : null;
        }
    }
    return null;
}

function extractVimeoId(url: URL): string | null {
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'vimeo.com' && host !== 'player.vimeo.com') return null;
    const parts = url.pathname.split('/').filter(Boolean);
    const candidate = parts[0] === 'video' ? parts[1] : parts[parts.length - 1];
    return candidate && VIMEO_ID_RE.test(candidate) ? candidate : null;
}

function extractGoogleDriveId(url: URL): string | null {
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'drive.google.com') return null;
    const fileMatch = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]+)/);
    if (fileMatch?.[1] && GDRIVE_ID_RE.test(fileMatch[1])) return fileMatch[1];
    const queryId = url.searchParams.get('id');
    return queryId && GDRIVE_ID_RE.test(queryId) ? queryId : null;
}

export function buildYouTubeEmbedUrl(id: string, startSeconds = 0, autoplay = false): string {
    const params = new URLSearchParams({
        rel: '0',
        modestbranding: '1',
    });
    if (startSeconds > 0) params.set('start', String(Math.floor(startSeconds)));
    if (autoplay) params.set('autoplay', '1');
    return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function parseVideoSource(rawUrl: string | undefined | null): ParsedVideoSource {
    const trimmed = (rawUrl ?? '').trim();
    if (!trimmed) return { kind: 'empty' };

    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
        return { kind: 'direct', src: trimmed };
    }

    let url: URL;
    try {
        url = new URL(trimmed);
    } catch {
        return { kind: 'invalid', reason: 'Địa chỉ video không hợp lệ.' };
    }

    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        return { kind: 'invalid', reason: 'Chỉ hỗ trợ liên kết HTTP/HTTPS hoặc đường dẫn nội bộ.' };
    }

    const ytId = extractYouTubeId(url);
    if (ytId) {
        return { kind: 'youtube', id: ytId, embedUrl: buildYouTubeEmbedUrl(ytId) };
    }

    const vimeoId = extractVimeoId(url);
    if (vimeoId) {
        return {
            kind: 'vimeo',
            id: vimeoId,
            embedUrl: `https://player.vimeo.com/video/${vimeoId}?title=0&byline=0&portrait=0`,
        };
    }

    const gdriveId = extractGoogleDriveId(url);
    if (gdriveId) {
        return {
            kind: 'gdrive',
            id: gdriveId,
            embedUrl: `https://drive.google.com/file/d/${gdriveId}/preview`,
        };
    }

    return { kind: 'direct', src: url.href };
}

export function formatTimestamp(totalSeconds: number): string {
    if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '00:00';
    const whole = Math.floor(totalSeconds);
    const hours = Math.floor(whole / 3600);
    const minutes = Math.floor((whole % 3600) / 60);
    const seconds = whole % 60;
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');
    return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}
