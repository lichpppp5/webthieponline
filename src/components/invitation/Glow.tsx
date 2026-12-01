// Đốm sáng bokeh trôi lơ lửng + vệt sáng lướt qua, tạo cảm giác lung linh. Chỉ dùng gradient (không filter) để nhẹ trên điện thoại.
const ORBS = [
  [8, 18, 46, 0], [78, 10, 64, 1.8], [62, 46, 38, 3.1], [20, 64, 56, 0.9], [86, 72, 42, 2.4],
  [40, 86, 70, 4.2], [50, 28, 30, 5.1], [12, 40, 34, 2.9], [92, 34, 28, 1.2],
] as const;

export function Glow({ sweep = true }: { sweep?: boolean }) {
  return (
    <div className="cv-glow" aria-hidden="true">
      {ORBS.map(([x, y, s, d], i) => (
        <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${-d}s, ${-d * 1.7}s` }} />
      ))}
      {sweep && <b className="cv-sweep" />}
    </div>
  );
}
