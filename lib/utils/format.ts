export function formatUsd(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

export function formatBsd(value: number) {
  return 'Bs. ' + new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

export function formatDate(value: string | Date) {
  const d = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('es-VE', { dateStyle: 'medium', timeStyle: 'short' }).format(d);
}

const ORDER_STATUS_LABEL: Record<string, string> = {
  awaiting_shipping_quote: 'Esperando cotización de envío',
  pendiente_pago: 'Pendiente de pago',
  pendiente_verificacion: 'Verificando pago',
  en_proceso: 'Comprando producto',
  en_casillero_miami: 'En casillero Miami',
  en_transito_ve: 'En tránsito a Venezuela',
  en_venezuela: 'Llegó a Venezuela',
  pendiente_pago_final: 'Pago final pendiente',
  pendiente_verificacion_final: 'Verificando pago final',
  entrega_nacional: 'Entrega nacional',
  en_camino: 'En camino',
  entregado: 'Entregado',
  cancelada: 'Cancelada',
};
const PAYMENT_STATUS_LABEL: Record<string, string> = {
  pendiente: 'Pendiente',
  verificado: 'Verificado',
  pagado: 'Pagado',
  rechazado: 'Rechazado',
  reembolsado: 'Reembolsado',
};
const PAYMENT_METHOD_LABEL: Record<string, string> = {
  pago_movil: 'Pago móvil',
  transferencia: 'Transferencia',
  stripe: 'Stripe',
  efectivo: 'Efectivo',
};

export function humanize(value: string | null | undefined) {
  if (!value) return '—';
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
export function orderStatusLabel(s: string | null | undefined) {
  return (s && ORDER_STATUS_LABEL[s]) || humanize(s);
}
export function paymentStatusLabel(s: string | null | undefined) {
  return (s && PAYMENT_STATUS_LABEL[s]) || humanize(s);
}
export function paymentMethodLabel(s: string | null | undefined) {
  return (s && PAYMENT_METHOD_LABEL[s]) || humanize(s);
}
