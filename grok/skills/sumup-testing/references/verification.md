# Verify fulfillment after payment

Use these scenarios with the project's test harness. Stub the provider responses for repeatable order-state checks. For end-to-end checks, use a sandbox merchant and the test data in [sandbox scenarios](scenarios.md).

## Hosted Checkout

1. Create a checkout for a known order and record its checkout ID, merchant, reference, amount, and currency. The order starts unpaid.
2. Return the buyer to the app while the checkout is pending. Deliver `CHECKOUT_STATUS_CHANGED` for that checkout and have the server read it back as `PENDING`. The order stays unpaid after both events.
3. Have the server read back a matching `PAID` checkout after the next notification. The order is fulfilled once. Replay the notification and check that fulfillment runs only once.
4. Repeat with a paid result for the wrong merchant, reference, amount, or currency. Each mismatch leaves the order unpaid. Also verify the documented decline path in the sandbox.

## Solo Cloud API

1. Start a reader checkout for a known order and store the accepted `data.client_transaction_id` with its merchant. Acceptance leaves the order unpaid.
2. Send `solo.transaction.updated` with a different `payload.client_transaction_id` or merchant. The order stays unpaid. For a matching notification, reconcile the transaction using the saved merchant and client transaction ID.
3. Check that a `PENDING` or `FAILED` transaction leaves the order unpaid, even if a notification claims success. A matching `SUCCESSFUL` transaction fulfills the order once. Replay the notification and check that fulfillment runs only once.
4. Verify the reader or Virtual Solo path separately. Use the checkout's minor-unit amount and compare the transaction's amount in major units of the same currency.
