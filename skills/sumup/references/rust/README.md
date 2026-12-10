# Rust SDK

> Prefer the latest SumUp docs first: `https://developer.sumup.com/tools/sdks/rust/index.md`
> LLM entrypoint for discovery: `https://developer.sumup.com/llms.txt`

Use the `sumup` crate.

## Online: create checkout

```rust
use sumup::resources::{checkouts::CreateRequest, Currency};

let checkout = client.checkouts().create(
    CreateRequest::builder()
        .merchant_code(merchant_code)
        .amount(15.0)
        .currency(Currency::EUR)
        .checkout_reference("order-1001")
        .build(),
).await?;
```

## Card-present: Cloud API checkout

```rust
use sumup::resources::readers::checkouts::{CreateRequest, CreateRequestTotalAmount};

let body = CreateRequest::builder()
    .total_amount(CreateRequestTotalAmount::builder().currency("EUR").value(1_500).build())
    .build();
let checkout = client.readers().checkouts().create(&merchant_code, &reader_id, body).await?;
```

## Reading Order

1. This file.
2. `references/checkouts-api/README.md` for online checkout API flow.
3. `references/checkout-widget/README.md` for client UI handoff.
4. `references/webhooks-3ds/README.md` for async confirmation.

## See Also

- `references/checkouts-api/README.md`
- `references/checkout-widget/README.md`
- `references/webhooks-3ds/README.md`
- `references/cloud-api/README.md`
- `references/checkout-playbook.md`
