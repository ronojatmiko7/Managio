// Indigo Focus Rail — Managio's visual signature.
// Use only for a meaningful message: dashboard welcome, diagnosis headline,
// coaching insight, completion message. No card around it.
export default function FocusRail({ eyebrow, title, children }) {
  return (
    <div className="focus-rail">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <p className="focus-title">{title}</p>
      {children && <p className="small muted" style={{ margin: 0 }}>{children}</p>}
    </div>
  );
}
