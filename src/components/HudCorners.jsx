const CORNERS = [
  { cls: 'hud-tl' },
  { cls: 'hud-tr' },
  { cls: 'hud-bl' },
  { cls: 'hud-br' },
];

export default function HudCorners() {
  return (
    <>
      {CORNERS.map(({ cls }) => (
        <div className={`hud-corner ${cls}`} key={cls}>
          <svg viewBox="0 0 26 26">
            <path d="M2 26V8a6 6 0 0 1 6-6h18" fill="none" stroke="#3fe0c5" strokeWidth="2" />
          </svg>
        </div>
      ))}
    </>
  );
}
