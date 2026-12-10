# Merchant workflows

Use the existing MCP connection and the intended merchant. Confirm which merchant only when the request and available context leave the choice ambiguous. The connected identity and granted scopes help diagnose access. A merchant or API read establishes access to that resource.

## Trace a checkout to a transaction

1. [Retrieve the checkout](https://developer.sumup.com/api/checkouts/get/) by checkout ID. If you have only an order or attempt reference, [list checkouts](https://developer.sumup.com/api/checkouts/list/) by `checkout_reference`. Compare the merchant, amount, and currency before choosing between attempts with the same reference.
2. Report the checkout status. For a paid checkout, use its `transaction_code` to [retrieve the transaction](https://developer.sumup.com/api/transactions/get/) under the same merchant. A checkout can contain several attempts in `transactions`. Match the paid attempt by its code when available.
3. If the checkout is pending or there is no linked transaction, report the observed state and which identifier is missing. For a Solo Cloud API payment, look up the transaction by `client_transaction_id` using the merchant from the accepted attempt.

## Check a payment or refund

1. [Retrieve the transaction](https://developer.sumup.com/api/transactions/get/) with the correct identifier field. A SumUp transaction code, transaction ID, and reader `client_transaction_id` use different query parameters.
2. Report the overall payment status and inspect the transaction's financial events for the requested refund. Compare the refund amount, currency, time, and event status. `REFUNDED` can describe a partial refund. Use the refunded amount from [transaction history](https://developer.sumup.com/api/transactions/list/) when available, and distinguish a matching refund from an unrelated earlier one.
3. Treat a missing or pending refund event as unresolved if the original refund request had an uncertain result. Verify it through reads before the user considers another refund.

## Reconcile a payout

1. [List payouts](https://developer.sumup.com/api/payouts/list/) for the merchant and requested inclusive payout dates. These are payout dates, which can differ from the original sale dates.
2. Match records using the payout `reference` or the original sale's `transaction_code`. If needed, look up the sale and inspect its payout date and financial events to narrow the search. Use the event or record status to distinguish a scheduled, failed, or completed payout where the data supports it.
3. Report the reference, payout date, status, amount, fee, and currency. Separate payouts from refund, chargeback, and other deductions when presenting totals. If the record limit was reached, narrow the date range before presenting a complete total. Describe unmatched records and any gaps in coverage.
