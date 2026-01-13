
import { toPng } from 'html-to-image';
import type { RefObject } from 'react';

export const downloadSmartSheet = async (ref: RefObject<HTMLElement>, fileName: string) => {
    if (!ref.current) return;

    try {
        const dataUrl = await toPng(ref.current, { cacheBust: true, pixelRatio: 2 });
        const link = document.createElement('a');
        link.download = `${fileName}.png`;
        link.href = dataUrl;
        link.click();
    } catch (err) {
        console.error('Failed to generate image', err);
    }
};
