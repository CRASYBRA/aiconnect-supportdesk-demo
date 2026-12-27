// Example opening hours of the fictional shop, in São Paulo time.
export const HOURS = [
  { label: 'Segunda a sexta', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], open: 9, close: 18 },
  { label: 'Sábado', days: ['Sat'], open: 9, close: 13 },
] as const;

const SAO_PAULO = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo',
  weekday: 'short',
  hour: 'numeric',
  hourCycle: 'h23',
});

export function isOpen(now = new Date()): boolean {
  const parts = Object.fromEntries(SAO_PAULO.formatToParts(now).map((part) => [part.type, part.value]));
  const hour = Number(parts.hour);
  return HOURS.some((slot) => (slot.days as readonly string[]).includes(parts.weekday!) && hour >= slot.open && hour < slot.close);
}
