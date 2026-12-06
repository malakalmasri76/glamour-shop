export const SHIPPING_FLAT = 500; // $5.00
export const FREE_SHIPPING_OVER = 6000; // $60.00

export const shippingFor = (subtotal: number) =>
  subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FLAT;