import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ImagePlus, RotateCcw, Sprout } from 'lucide-react';
import { BANNER_PHOTO_ACCEPT, clearBannerPhoto, loadBannerPhoto, prepareBannerPhoto, saveBannerPhoto } from '../utils/bannerPhoto';

const DEFAULT_BACKGROUND = '/study-garden.jpg';

export default function DashboardGardenBanner({ userId }) {
    const fileInput = useRef(null);
    const uploadButton = useRef(null);
    const liveUrl = useRef('');
    const mounted = useRef(false);
    const [photoUrl, setPhotoUrl] = useState('');
    const [busy, setBusy] = useState(true);
    const [error, setError] = useState('');

    const showPhoto = useCallback((photo) => {
        if (!mounted.current) return;
        const previous = liveUrl.current;
        liveUrl.current = photo ? URL.createObjectURL(photo) : '';
        setPhotoUrl(liveUrl.current);
        if (previous) URL.revokeObjectURL(previous);
    }, []);

    useEffect(() => {
        mounted.current = true;
        let cancelled = false;
        loadBannerPhoto(userId)
            .then(photo => { if (!cancelled) showPhoto(photo); })
            .catch(() => { if (!cancelled) showPhoto(null); })
            .finally(() => { if (!cancelled) setBusy(false); });

        return () => {
            cancelled = true;
            mounted.current = false;
            if (liveUrl.current) URL.revokeObjectURL(liveUrl.current);
            liveUrl.current = '';
        };
    }, [showPhoto, userId]);

    async function changePhoto(event) {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        setBusy(true);
        setError('');

        try {
            const photo = await prepareBannerPhoto(file);
            try {
                await saveBannerPhoto(userId, photo);
            } catch {
                throw new Error('Could not save the photo in this browser.');
            }
            showPhoto(photo);
        } catch (err) {
            if (mounted.current) setError(err.message);
        } finally {
            if (mounted.current) setBusy(false);
        }
    }

    async function restoreDefault() {
        setBusy(true);
        setError('');
        try {
            await clearBannerPhoto(userId);
            showPhoto(null);
            requestAnimationFrame(() => uploadButton.current?.focus());
        } catch {
            if (mounted.current) setError('Could not remove the background photo. Try again.');
        } finally {
            if (mounted.current) setBusy(false);
        }
    }

    const uploadLabel = photoUrl ? 'Replace banner photo' : 'Upload banner photo';

    return (
        <section className="dashboard-garden-feature" data-custom-background={Boolean(photoUrl) || undefined} aria-labelledby="dashboard-garden-heading">
            <img src={photoUrl || DEFAULT_BACKGROUND} alt="" className="dashboard-garden-art" />
            <div className="dashboard-garden-tools" aria-busy={busy}>
                <input ref={fileInput} type="file" accept={BANNER_PHOTO_ACCEPT} onChange={changePhoto} hidden />
                <button
                    ref={uploadButton}
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    aria-label={uploadLabel}
                    title={uploadLabel}
                    disabled={busy}
                >
                    <ImagePlus size={18} aria-hidden="true" />
                </button>
                {photoUrl && (
                    <button type="button" onClick={restoreDefault} aria-label="Restore default background" title="Restore default background" disabled={busy}>
                        <RotateCcw size={18} aria-hidden="true" />
                    </button>
                )}
            </div>
            <div className="dashboard-garden-copy">
                <h2 id="dashboard-garden-heading">Focus Garden</h2>
                <p>Grow a plant with every completed focus session.</p>
                <Link to="/pomodoro" className="dashboard-garden-link liquid-glass">
                    <Sprout size={18} aria-hidden="true" /> Start a focus session <ArrowRight size={16} aria-hidden="true" />
                </Link>
                {error && <p className="dashboard-garden-photo-error" role="alert">{error}</p>}
            </div>
        </section>
    );
}
