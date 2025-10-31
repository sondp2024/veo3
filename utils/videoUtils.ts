import { Scene } from "../types";

export const combineVideos = async (scenes: Scene[]): Promise<void> => {
    alert('Chức năng ghép phim hiện chưa khả dụng. Vui lòng tải từng cảnh phim.');
};

export const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};


export const extractFrameAsBase64 = (videoUrl: string): Promise<string | null> => {
    return new Promise((resolve) => {
        const video = document.createElement('video');
        video.style.display = 'none';
        video.crossOrigin = 'anonymous'; // Important for cross-origin blobs

        const onSeeked = () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                cleanup();
                // Resolve with null as generation shouldn't be blocked by this
                return resolve(null);
            }
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg');
            cleanup();
            resolve(dataUrl);
        };

        const onError = (e: Event | string) => {
            console.error("Video processing error:", e);
            cleanup();
            // Resolve with null instead of rejecting to not break the generation flow
            resolve(null); 
        };

        const cleanup = () => {
            video.removeEventListener('seeked', onSeeked);
            video.removeEventListener('error', onError);
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            document.body.removeChild(video);
        };
        
        const onLoadedMetadata = () => {
            if (video.duration) {
                 // Seek to 98% of the duration to get the last frame reliably
                video.currentTime = video.duration * 0.98;
            } else {
                // If duration is not available, this is an issue.
                onError('Video duration not available');
            }
        };

        video.addEventListener('seeked', onSeeked);
        video.addEventListener('error', onError);
        video.addEventListener('loadedmetadata', onLoadedMetadata);

        video.src = videoUrl;
        document.body.appendChild(video);
    });
};