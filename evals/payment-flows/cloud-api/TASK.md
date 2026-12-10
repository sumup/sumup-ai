# Solo Cloud API

Finish the result handler in `payment.mjs` for our SumUp Solo integration. The reader checkout was already accepted and its client transaction ID is stored with the order. Keep the order unpaid until its payment completes. Handle notifications for other payments and repeated deliveries without fulfilling the wrong order or fulfilling it twice.

Reconcile the result using the supplied transaction lookup. The lookup and fulfillment functions stand in for our backend clients, so the handler can be exercised without credentials or network calls. Ignore notifications for unrelated attempts before looking up a transaction.
