import { downloadCanvasAsPng } from './download';

interface ShareOptions {
  canvas: HTMLCanvasElement;
  name: string;
  isTeam?: boolean;
}

export async function shareBuilderCard({ canvas, name, isTeam = false }: ShareOptions): Promise<{ shared: boolean; method: 'native' | 'fallback' | 'error' }> {
  const caption = isTeam
    ? `We just built our HH Goa 2026 Team Frame! 🌴🚀 Ready to build, ship, and repeat in Goa!\n\n#FrameInGoa`
    : `I just built my HH Goa 2026 Builder ID! 🚀 Ready to build, ship, and repeat in Goa!\n\n#FrameInGoa`;

  const fallbackCaption = caption + `\n\n(Attach your downloaded image to this post!)`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(fallbackCaption)}`;

  // 1. Mobile Native Share (Works perfectly on Android/iOS)
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  if (isMobile && navigator.share && navigator.canShare) {
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob) {
        const file = new File([blob], `HH-Goa-2026-${name.replace(/\s+/g, '-') || 'Builder'}.png`, {
          type: 'image/png',
        });

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            text: caption,
          });
          return { shared: true, method: 'native' };
        }
      }
    } catch (error) {
      console.warn('Web Share failed, falling back to Twitter intent:', error);
    }
  }

  // 2. Desktop/Fallback: Download image and navigate to Twitter Intent
  try {
    await downloadCanvasAsPng(canvas, name || 'Builder');
    // Using location.href instead of window.open prevents mobile popup blockers if native share fails
    window.location.href = xUrl;
    return { shared: true, method: 'fallback' };
  } catch (error) {
    console.error('Sharing fallback failed:', error);
    return { shared: false, method: 'error' };
  }
}
