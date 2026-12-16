import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    DEFAULT_DEMO_CONFIG,
    DEFAULT_DEMO_POSTERS,
    resolveChapters,
    resolvePosterUrl,
    resolveThemedMedia,
} from '../src/lib/demo-config.ts';

test('picks light or dark video when both theme URLs are set', () => {
    const cfg = {
        ...DEFAULT_DEMO_CONFIG,
        videoUrl: 'https://cdn.example.com/fallback.mp4',
        videoUrlLight: 'https://cdn.example.com/demo-light.mp4',
        videoUrlDark: 'https://cdn.example.com/demo-dark.mp4',
        posterUrlLight: 'https://cdn.example.com/poster-light.webp',
        posterUrlDark: 'https://cdn.example.com/poster-dark.webp',
    };

    assert.deepEqual(resolveThemedMedia(cfg, 'light'), {
        videoUrl: 'https://cdn.example.com/demo-light.mp4',
        posterUrl: 'https://cdn.example.com/poster-light.webp',
        hasDualThemeVideos: true,
    });
    assert.deepEqual(resolveThemedMedia(cfg, 'dark'), {
        videoUrl: 'https://cdn.example.com/demo-dark.mp4',
        posterUrl: 'https://cdn.example.com/poster-dark.webp',
        hasDualThemeVideos: true,
    });
});

test('falls back cleanly when only single videoUrl or single theme video is provided', () => {
    const single = {
        ...DEFAULT_DEMO_CONFIG,
        videoUrl: 'https://cdn.example.com/shared.mp4',
    };
    assert.deepEqual(resolveThemedMedia(single, 'light'), {
        videoUrl: 'https://cdn.example.com/shared.mp4',
        posterUrl: '',
        hasDualThemeVideos: false,
    });
    assert.deepEqual(resolveThemedMedia(single, 'dark'), {
        videoUrl: 'https://cdn.example.com/shared.mp4',
        posterUrl: '',
        hasDualThemeVideos: false,
    });

    const onlyDark = {
        ...DEFAULT_DEMO_CONFIG,
        videoUrlDark: 'https://cdn.example.com/only-dark.mp4',
    };
    assert.deepEqual(resolveThemedMedia(onlyDark, 'light'), {
        videoUrl: 'https://cdn.example.com/only-dark.mp4',
        posterUrl: '',
        hasDualThemeVideos: false,
    });
});

test('falls back to themed eye-logo poster when posterUrl is unset', () => {
    assert.equal(resolvePosterUrl('', 'light'), DEFAULT_DEMO_POSTERS.light);
    assert.equal(resolvePosterUrl('   ', 'dark'), DEFAULT_DEMO_POSTERS.dark);
    assert.equal(
        resolvePosterUrl('https://cdn.example.com/custom.webp', 'dark'),
        'https://cdn.example.com/custom.webp',
    );
});

test('returns empty chapters when no video is configured and preserves valid chapters when video exists', () => {
    const sample = [
        { id: 'overview', title: 'Tổng quan', description: 'Mô tả', timeSec: 0 },
        { id: 'bad', title: 123, description: 'Lỗi', timeSec: 10 },
    ];
    assert.deepEqual(resolveChapters(sample, false), []);
    assert.deepEqual(resolveChapters(sample, true), [
        { id: 'overview', title: 'Tổng quan', description: 'Mô tả', timeSec: 0 },
    ]);
});
