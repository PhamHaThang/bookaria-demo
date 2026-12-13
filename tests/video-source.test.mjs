import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatTimestamp, parseVideoSource } from '../src/lib/video-source.ts';

test('returns empty for blank input and direct for relative/MP4 URLs', () => {
    assert.deepEqual(parseVideoSource(''), { kind: 'empty' });
    assert.deepEqual(parseVideoSource('   '), { kind: 'empty' });
    assert.deepEqual(parseVideoSource('/demo.mp4'), { kind: 'direct', src: '/demo.mp4' });
    assert.deepEqual(parseVideoSource('https://cdn.bookaria.id.vn/demo/master.mp4'), {
        kind: 'direct',
        src: 'https://cdn.bookaria.id.vn/demo/master.mp4',
    });
});

test('parses YouTube watch, short, shorts, and embed URLs into nocookie embeds', () => {
    assert.deepEqual(parseVideoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), {
        kind: 'youtube',
        id: 'dQw4w9WgXcQ',
        embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1',
    });
    assert.deepEqual(parseVideoSource('https://youtu.be/dQw4w9WgXcQ?t=42'), {
        kind: 'youtube',
        id: 'dQw4w9WgXcQ',
        embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1',
    });
    assert.equal(parseVideoSource('https://youtube.com/shorts/dQw4w9WgXcQ').kind, 'youtube');
});

test('parses Google Drive and Vimeo sharing links', () => {
    assert.deepEqual(
        parseVideoSource(
            'https://drive.google.com/file/d/1AbCDefGhIjKlMnOpQrStUvWxYz/view?usp=sharing',
        ),
        {
            kind: 'gdrive',
            id: '1AbCDefGhIjKlMnOpQrStUvWxYz',
            embedUrl: 'https://drive.google.com/file/d/1AbCDefGhIjKlMnOpQrStUvWxYz/preview',
        },
    );
    assert.deepEqual(parseVideoSource('https://vimeo.com/123456789'), {
        kind: 'vimeo',
        id: '123456789',
        embedUrl: 'https://player.vimeo.com/video/123456789?title=0&byline=0&portrait=0',
    });
});

test('rejects unsafe schemes and formats timestamps cleanly', () => {
    assert.equal(parseVideoSource('javascript:alert(1)').kind, 'invalid');
    assert.equal(parseVideoSource('//evil.example/video.mp4').kind, 'invalid');
    assert.equal(formatTimestamp(0), '00:00');
    assert.equal(formatTimestamp(95), '01:35');
    assert.equal(formatTimestamp(3665), '1:01:05');
});
