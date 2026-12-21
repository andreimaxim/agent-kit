export function NotificationForm({ start, end }: { start: number; end: number }) {
  const err = end <= start ? "Invalid time range" : null;
  return <div><label>Quiet hours</label>{err && <p>{err}</p>}</div>;
}
