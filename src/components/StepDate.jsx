// The manager picks the date for each step; the app never schedules on their behalf.
const todayIso = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
};

export default function StepDate({ value, onChange, label = 'Tanggal' }) {
  return (
    <label className="date-field" onClick={(e) => e.stopPropagation()}>
      <span className="caption muted">{value ? label : 'Pilih tanggal'}</span>
      <input type="date" value={value || ''} min={value && value < todayIso() ? value : todayIso()}
        onChange={(e) => onChange(e.target.value)} aria-label={label} />
    </label>
  );
}
