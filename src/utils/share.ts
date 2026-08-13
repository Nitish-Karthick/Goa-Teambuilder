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

  // Directly use the Twitter Intent approach since the button explicitly says "Share to X".
  // The generic navigator.share() opens system menus (like Windows Share) which often lack a direct X option.
  try {
    // Download first
    await downloadCanvasAsPng(canvas, name || 'Builder');

    // Open X Intent
    const fallbackCaption = caption + `\n\n(Attach your downloaded image to this post!)`;
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(fallbackCaption)}`;
    window.open(xUrl, '_blank', 'noopener,noreferrer');
    
    return { shared: true, method: 'fallback' };
  } catch (error) {
    console.error('Sharing fallback failed:', error);
    return { shared: false, method: 'error' };
  }
}
