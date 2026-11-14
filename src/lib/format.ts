const currency = new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' });
const integer = new Intl.NumberFormat('es-DO');

export function formatCurrency(amount: number): string {
  return currency.format(amount);
}

export function formatInteger(value: number): string {
  return integer.format(value);
}
