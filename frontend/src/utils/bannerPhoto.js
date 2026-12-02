const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const MAX_IMAGE_EDGE = 1600;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const PHOTO_STORE = 'photos';

export const BANNER_PHOTO_ACCEPT = PHOTO_TYPES.join(',');

export function validateBannerPhoto(file) {
    if (!file || !PHOTO_TYPES.includes(file.type)) throw new Error('Choose a JPG, PNG or WebP photo.');
    if (file.size === 0) throw new Error('This photo is empty.');
    if (file.size > MAX_UPLOAD_BYTES) throw new Error('Choose a photo of 12 MB or less.');
}

export function bannerPhotoSize(width, height) {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
        throw new Error('Could not open this photo.');
    }
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(width, height));
    return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export async function prepareBannerPhoto(file) {
    validateBannerPhoto(file);
    const source = URL.createObjectURL(file);
    try {
        const image = new Image();
        image.src = source;
        await image.decode();
        const { width, height } = bannerPhotoSize(image.naturalWidth, image.naturalHeight);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d', { alpha: false });
        if (!context) throw new Error('No canvas context');
        context.fillStyle = '#101b18';
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        return await new Promise((resolve, reject) => {
            canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not encode photo')), 'image/jpeg', .86);
        });
    } catch {
        throw new Error('Could not open this photo. Try another image.');
    } finally {
        URL.revokeObjectURL(source);
    }
}

function openPhotoDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('studybuddy-banner-photos', 1);
        request.onupgradeneeded = () => request.result.createObjectStore(PHOTO_STORE);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function withPhotoStore(mode, operation) {
    const database = await openPhotoDatabase();
    try {
        return await new Promise((resolve, reject) => {
            const transaction = database.transaction(PHOTO_STORE, mode);
            const request = operation(transaction.objectStore(PHOTO_STORE));
            transaction.oncomplete = () => resolve(request.result);
            transaction.onabort = () => reject(transaction.error ?? new Error('Photo storage unavailable'));
        });
    } finally {
        database.close();
    }
}

export const loadBannerPhoto = (userId) => withPhotoStore('readonly', store => store.get(userId));
export const saveBannerPhoto = (userId, photo) => withPhotoStore('readwrite', store => store.put(photo, userId));
export const clearBannerPhoto = (userId) => withPhotoStore('readwrite', store => store.delete(userId));
