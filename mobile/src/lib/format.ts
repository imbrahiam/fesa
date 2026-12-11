const currency = new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' });

export function formatCurrency(amount: number): string {
  return currency.format(amount);
}

const dateTime = new Intl.DateTimeFormat('es-DO', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'America/Santo_Domingo',
});

/** A moment as FESA reads it: Santo Domingo time, whatever zone the phone is in. */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}
