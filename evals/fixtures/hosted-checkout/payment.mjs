/**
 * Handle a SumUp event for an order with a saved checkout.
 *
 * The order carries id, checkout_id, checkout_reference, merchant_code, amount
 * (major units), currency, and fulfilled. The caller persists updates between
 * deliveries. fulfill(orderId) performs fulfillment each time it is called.
 *
 * getCheckout(checkoutId) returns a Checkouts API record with id,
 * checkout_reference, merchant_code, amount, currency, and status, or null
 * when unavailable. The event is the incoming payload.
 */
export function handleNotification(order, event, getCheckout, fulfill) {
  throw new Error("Not implemented");
}
