/**
 * Handle a SumUp event for an order with an accepted Solo checkout.
 *
 * The order carries id, client_transaction_id, merchant_code, amount_minor,
 * currency (EUR in this fixture), and fulfilled. The caller persists updates
 * between deliveries. fulfill(orderId) performs fulfillment each time it is called.
 *
 * getTransaction(merchantCode, clientTransactionId) returns a Transactions API
 * record with merchant_code, amount (major units), currency, and status, or null
 * when unavailable. The event is the incoming payload.
 */
export function handleNotification(order, event, getTransaction, fulfill) {
  throw new Error("Not implemented");
}
