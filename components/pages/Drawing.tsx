import type { DrawingTone } from './drawings';

/** A line drawing inside its coloured panel. Decorative: the text next to it says the same. */
export function PanelDrawing({ svg, tone, className = '' }: { svg: string; tone: DrawingTone; className?: string }) {
  return (
    <span className={`pic ${tone} ${className}`.trim()} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
  );
}

/**
 * A large drawing that brings its own label (role="img" + aria-label inside the SVG).
 * display: contents keeps the <svg> a direct grid item, as in the design.
 */
export function SceneDrawing({ svg }: { svg: string }) {
  return <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
