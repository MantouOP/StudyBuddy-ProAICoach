export function getLocalAuthUrl(location) {
    const url = new URL(location);
    if (url.hostname !== '127.0.0.1') return null;
    url.hostname = 'localhost';
    return url.href;
}

export function usePopupForHost(hostname) {
    return hostname === 'localhost';
}
