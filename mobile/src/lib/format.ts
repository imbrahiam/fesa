const currency = new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' });

export function formatCurrency(amount: number): string {
  return currency.format(amount);
}
