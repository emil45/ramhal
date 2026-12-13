# Grow through Make: two scenarios

Israeli shekel orders are paid on Grow's page. This site does not hold a Grow
API key; it talks to Make, and Make holds the Grow connection. Make's free plan
allows two active scenarios, so the site's two calls (create a link, check a
status) share one webhook and a router, and Grow's notification is the second.
The site's side is `src/lib/payment/growProvider.ts`, the message shapes are in
`src/lib/payment/growMapping.ts`, and the callback is
`src/app/(payload)/api/webhooks/grow/route.ts`.

Every call in either direction carries the header `x-ramhal-webhook-secret`
with the same value as the site's `GROW_WEBHOOK_SECRET`. A Make scenario that
answers a call from the site needs no check of its own beyond being private;
the scenario that calls the site must send the header.

Build the scenarios on a **Grow Sandbox** connection first (connection type
"Grow Sandbox", account number is the ID or company number linked to the Grow
account, then the SMS code). Sandbox accepts test cards such as
`4580458045804580`; Bit, Apple Pay, Google Pay and PayBox can charge real money
even there. Switch to production by selecting a connection of type "Grow".

## 1. Site to Grow (site calls Make)

Trigger: **Webhooks → Custom webhook**. Its address goes into both
`GROW_CREATE_PAYMENT_URL` and `GROW_PAYMENT_STATUS_URL`. A **Router** follows:
the route "Payment status" has the filter "processId exists"; the fallback
route "Create payment link" takes everything else.

### Create payment link (fallback route)

The site POSTs JSON:

| Field | Meaning |
| --- | --- |
| `orderNumber` | The order's number, number |
| `title` | Page title for the customer, text without punctuation |
| `amount` | Shekels, number with up to two decimals |
| `vatType` | `regular` or `exempt`, from `GROW_VAT_TYPE` |
| `payer.fullName`, `payer.phone`, `payer.email` | Already normalised: two names, phone as `0501234567` |
| `successUrl` | Where Grow sends the customer after paying |

Then **Grow → Create Payment Link** with Sending Mode `none`:

- Notify URL: the address of scenario 2's webhook (Grow calls it on every payment change).
- Success URL: `successUrl`. Title: `title`. Full name, phone, email from `payer`.
- Charge type: regular. Payment type: payments, one payment.
- One product: name `title`, price `amount`, quantity 1, VAT type chosen in
  the module to match the Grow account. The sandbox account rejects "VAT
  exempt" (`427 products.data[0].vatType`), so it is set to "Regular VAT"
  there; check it again on the production connection, and keep
  `GROW_VAT_TYPE` saying the same thing.
- Custom field 1: `orderNumber`, to find the payment in Grow's panel.

Finish with **Webhooks → Webhook response**, status 200, JSON body:

```json
{ "processId": "<Payment Link Process ID>", "processToken": "<Payment Link Process Token>", "paymentUrl": "<URL>" }
```

### Payment status (route with the processId filter)

The site POSTs `{ "processId": "...", "processToken": "..." }`. **Grow → Get
Payment Link Info** looks the link up and a **Webhook response** answers:

```json
{ "statusCode": "2", "transactionId": "421100" }
```

`statusCode` is Grow's own (`2` paid, `0` not paid, `4` cancelled before
transmission, `9` denied; refunds `3`, `6`). When the link has several
transactions, answer with the paid one if there is one, otherwise the latest.
`transactionId` may be left out when there is none. The site treats any other
code as an error, deliberately.

With `T` the module's "Payment link transactions[]" and `X` standing for
`flatten(map(T; transactions))`, the body is

```
{"statusCode":"{{if(contains(map(X; statusCode); 2); 2; ifempty(last(map(X; statusCode)); 0))}}",
 "transactionId":"{{ifempty(first(map(X; transactionId; statusCode; 2)); last(map(X; transactionId)))}}"}
```

typed in Make's editor, where function names become tokens and text arguments
take no quotation marks (Make keeps quotes as part of the text).

## 2. Grow to site (Grow calls Make, Make calls the site)

Trigger: **Grow → Notify URL Webhook** (its address goes into scenario 1's
Notify URL). Then, in this order:

1. **HTTP → Make a request**: POST to `https://<site>/api/webhooks/grow` with
   the secret header and body
   `{ "processId": "<paymentLinkProcessId>", "processToken": "<paymentLinkProcessToken>" }`
   from Grow's callback. Set "Return error if HTTP request fails" to Yes.
2. Only when step 1 returned 2xx: **Grow → Approve Transaction** with the
   callback's transaction id and token.

Approving only after the site has answered means a failed call leaves the
notification unapproved, so Grow sends it again, up to five more times.

## Site configuration

`PAYMENT_PROVIDER=grow,paypal`, or `PAYMENT_PROVIDER=grow` until PayPal is
ready: checkout then takes payment for shekel orders to Israel only, and says
so to anyone else (`choosePaymentProvider.ts`). Plus `GROW_CREATE_PAYMENT_URL`,
`GROW_PAYMENT_STATUS_URL`, `GROW_WEBHOOK_SECRET` and `GROW_VAT_TYPE`
(see `.env.example`). All four Grow variables are required together.
