import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFacebookShareUrl,
  extractEmbedUrl,
  extractYouTubeId,
  getVideoPlatform,
  getYouTubeThumbnailUrls,
} from './videoUtils.ts';

test('extractYouTubeId parses watch, youtu.be, shorts, live, and embed URLs', () => {
  assert.equal(
    extractYouTubeId('https://www.youtube.com/watch?v=aqz-KE-bpKQ'),
    'aqz-KE-bpKQ'
  );
  assert.equal(
    extractYouTubeId('https://youtu.be/LXb3EKWsInQ?si=test'),
    'LXb3EKWsInQ'
  );
  assert.equal(
    extractYouTubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ'),
    'dQw4w9WgXcQ'
  );
  assert.equal(
    extractYouTubeId('https://www.youtube.com/live/5qap5aO4i9A'),
    '5qap5aO4i9A'
  );
  assert.equal(
    extractYouTubeId('https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ'),
    'aqz-KE-bpKQ'
  );
  assert.equal(extractYouTubeId('https://vimeo.com/12345678'), null);
  assert.equal(extractYouTubeId('not-a-url'), null);
});

test('getYouTubeThumbnailUrls returns maxresdefault primary and hqdefault fallback', () => {
  const thumbs = getYouTubeThumbnailUrls('aqz-KE-bpKQ');
  assert.equal(thumbs.primary, 'https://i.ytimg.com/vi/aqz-KE-bpKQ/maxresdefault.jpg');
  assert.equal(thumbs.fallback, 'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg');
});

test('getVideoPlatform identifies YouTube, TikTok, Instagram, Facebook, and Vimeo', () => {
  assert.equal(getVideoPlatform('https://www.youtube.com/watch?v=aqz-KE-bpKQ'), 'youtube');
  assert.equal(getVideoPlatform('https://www.tiktok.com/@ngwatano/video/123'), 'tiktok');
  assert.equal(getVideoPlatform('https://www.instagram.com/reel/Cx123/'), 'instagram');
  assert.equal(getVideoPlatform('https://fb.watch/abc123/'), 'facebook');
  assert.equal(getVideoPlatform('https://vimeo.com/123456'), 'vimeo');
  assert.equal(getVideoPlatform('https://example.com/clip.mp4'), 'external');
});

test('extractEmbedUrl and buildFacebookShareUrl format URLs properly', () => {
  assert.equal(
    extractEmbedUrl('https://www.youtube.com/watch?v=aqz-KE-bpKQ'),
    'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?autoplay=1&rel=0'
  );
  assert.equal(
    extractEmbedUrl('https://vimeo.com/76979871'),
    'https://player.vimeo.com/video/76979871?autoplay=1'
  );
  assert.equal(
    extractEmbedUrl('https://youtu.be/KpIQFfWNcaQ?si=6oTC-YuDmwIknpiB', false),
    'https://www.youtube-nocookie.com/embed/KpIQFfWNcaQ?rel=0'
  );
  assert.equal(
    buildFacebookShareUrl('https://ngwatano.ke/aspirants/peter'),
    'https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fngwatano.ke%2Faspirants%2Fpeter'
  );
});
