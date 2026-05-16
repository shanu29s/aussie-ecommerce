const GST_RATE = 0.1;
const FREE_SHIPPING_THRESHOLD = 150;
const STANDARD_SHIPPING = 9.95;

export const calcOrderPrices = (items) => {
  const itemsPrice = items.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingPrice =
    itemsPrice >= FREE_SHIPPING_THRESHOLD || itemsPrice === 0 ? 0 : STANDARD_SHIPPING;
  const taxPrice = Math.round(itemsPrice * GST_RATE * 100) / 100;
  const totalPrice = Math.round((itemsPrice + shippingPrice) * 100) / 100;

  return { itemsPrice, shippingPrice, taxPrice, totalPrice };
};

export { GST_RATE, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING };
