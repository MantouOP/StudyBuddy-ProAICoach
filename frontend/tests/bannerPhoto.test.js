import assert from 'node:assert/strict';
import test from 'node:test';
import { bannerPhotoSize, validateBannerPhoto } from '../src/utils/bannerPhoto.js';

test('banner uploads accept non-empty JPEG, PNG and WebP photos', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
        assert.doesNotThrow(() => validateBannerPhoto({ type, size: 1024 }));
    }
    assert.throws(() => validateBannerPhoto({ type: 'image/svg+xml', size: 200 }), /JPG, PNG or WebP/);
    assert.throws(() => validateBannerPhoto({ type: 'image/png', size: 0 }), /empty/);
    assert.throws(() => validateBannerPhoto({ type: 'image/jpeg', size: 13 * 1024 * 1024 }), /12 MB/);
});

test('large photos shrink to the banner image limit without being stretched', () => {
    assert.deepEqual(bannerPhotoSize(4000, 2000), { width: 1600, height: 800 });
    assert.deepEqual(bannerPhotoSize(3000, 6000), { width: 800, height: 1600 });
    assert.deepEqual(bannerPhotoSize(450, 600), { width: 450, height: 600 });
    assert.deepEqual(bannerPhotoSize(9000, 1), { width: 1600, height: 1 });
    assert.throws(() => bannerPhotoSize(0, 800), /open this photo/);
});
