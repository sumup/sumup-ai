# Hosted Checkout

Finish the SumUp Hosted Checkout notification handler in `payment.mjs`. A checkout already exists for the order. The buyer can return to our site before the payment finishes, and the same notification can arrive repeatedly. Fulfill the order once its payment is confirmed. Leave a failed, pending, missing, or unrelated payment unpaid.

Use the supplied checkout lookup and fulfillment functions. They stand in for our backend clients, so the handler can be exercised without credentials or network calls.
