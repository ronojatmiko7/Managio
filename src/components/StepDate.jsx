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

// One tap puts the step into the manager's own calendar, which then handles the reminder.
// Timed 09:00–09:30 so calendar apps apply their default reminder; the manager can change the time before saving.
const compact = (iso, hhmm) => `${iso.replaceAll('-', '')}T${hhmm}00`;

export function AddToCalendar({ iso, title, details }) {
  if (!iso) return null;
  const start = compact(iso, '0900');
  const end = compact(iso, '0930');
  const body = `${details}\n\nBuka Managio: ${window.location.origin}/`;
  const google = `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${start}/${end}`, details: body })}`;
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\;');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Managio//ID', 'BEGIN:VEVENT',
    `UID:${iso}-${Math.random().toString(36).slice(2)}@managio`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(body)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const icsHref = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
  const fileName = `managio-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)}.ics`;
  return (
    <div className="cal-links" onClick={(e) => e.stopPropagation()}>
      <a className="link-btn" href={google} target="_blank" rel="noopener noreferrer">Tambah ke Google Calendar</a>
      <a className="link-btn" href={icsHref} download={fileName}>Unduh untuk kalender lain</a>
    </div>
  );
}
