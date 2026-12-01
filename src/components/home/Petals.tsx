/** Cánh hoa và trái tim bay nhẹ ở nền (thuần CSS, không cần JS). */
const ITEMS = Array.from({ length: 16 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { left: Math.round(r(1) * 100), size: 10 + Math.round(r(2) * 14), dur: 11 + Math.round(r(3) * 10), delay: -Math.round(r(4) * 20), drift: Math.round(r(5) * 80 - 40), heart: i % 3 === 0, hue: i % 4 };
});
const COLORS = ["#f7a6b8", "#f4708f", "#ffd27a", "#fbc4a8"];

export function Petals({ count = 16 }: { count?: number }) {
  return (
    <div className="petals" aria-hidden="true">
      {ITEMS.slice(0, count).map((p, i) => (
        <span key={i} className="petal" style={{ left: `${p.left}%`, width: p.size, height: p.size, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, ["--drift" as string]: `${p.drift}px`, color: COLORS[p.hue] }}>
          {p.heart ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3 1.7-1.8 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="currentColor" d="M12 2c4 3.5 6 7 6 10.5A6 6 0 0 1 12 22a6 6 0 0 1-6-9.5C6 9 8 5.5 12 2z" opacity=".85" /></svg>
          )}
        </span>
      ))}
    </div>
  );
}
