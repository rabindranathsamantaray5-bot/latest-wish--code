# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: razorpay.spec.ts >> Razorpay Test Mode creates a bound order and rejects a forged callback
- Location: tests\e2e\razorpay.spec.ts:30:1

# Error details

```
Error: At least one active paid template is required

expect(received).toBeTruthy()

Received: undefined
```

# Test source

```ts
  1   | import { expect, test } from "@playwright/test";
  2   | import { readFileSync } from "node:fs";
  3   | 
  4   | function localEnv() {
  5   |   const values: Record<string, string> = {};
  6   |   for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
  7   |     const match = line.match(/^([^#=]+)=(.*)$/);
  8   |     if (match?.[1] && match[2] !== undefined) {
  9   |       values[match[1].trim()] = match[2].trim().replace(/^(['"])(.*)\1$/, "$2");
  10  |     }
  11  |   }
  12  |   return values;
  13  | }
  14  | 
  15  | const env = localEnv();
  16  | const supabaseUrl = env["SUPABASE_URL"];
  17  | const serviceKey = env["SUPABASE_SERVICE_ROLE_KEY"];
  18  | const razorpayKeyId = env["RAZORPAY_KEY_ID"];
  19  | const razorpayKeySecret = env["RAZORPAY_KEY_SECRET"];
  20  | const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  21  | const email = `razorpay-e2e-${runId}@example.com`;
  22  | const password = `Rzp-${runId}-Safe!`;
  23  | 
  24  | const serviceHeaders = {
  25  |   apikey: serviceKey,
  26  |   Authorization: `Bearer ${serviceKey}`,
  27  |   "Content-Type": "application/json",
  28  | };
  29  | 
  30  | test("Razorpay Test Mode creates a bound order and rejects a forged callback", async ({
  31  |   request,
  32  | }) => {
  33  |   test.slow();
  34  |   expect(razorpayKeyId).toMatch(/^rzp_test_/);
  35  |   expect(razorpayKeySecret).toBeTruthy();
  36  | 
  37  |   let userId = "";
  38  |   let purchaseId = "";
  39  |   try {
  40  |     const createUser = await request.post(`${supabaseUrl}/auth/v1/admin/users`, {
  41  |       headers: serviceHeaders,
  42  |       data: { email, password, email_confirm: true, user_metadata: { full_name: "Razorpay E2E" } },
  43  |     });
  44  |     expect(createUser.ok()).toBeTruthy();
  45  |     userId = (await createUser.json()).id;
  46  | 
  47  |     const tokenResponse = await request.post(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
  48  |       headers: { apikey: serviceKey, "Content-Type": "application/json" },
  49  |       data: { email, password },
  50  |     });
  51  |     expect(tokenResponse.ok()).toBeTruthy();
  52  |     const accessToken = (await tokenResponse.json()).access_token;
  53  |     const tokenPayload = JSON.parse(
  54  |       Buffer.from(accessToken.split(".")[1], "base64url").toString("utf8"),
  55  |     );
  56  |     expect(tokenPayload.sub).toBe(userId);
  57  | 
  58  |     const catalog = await request.get(
  59  |       `${supabaseUrl}/rest/v1/templates?active=eq.true&select=id,price,discount_price&limit=100`,
  60  |       { headers: serviceHeaders },
  61  |     );
  62  |     expect(catalog.ok()).toBeTruthy();
  63  |     const paidTemplate = (await catalog.json()).find((item: any) => {
  64  |       const payable = item.discount_price == null ? item.price : item.discount_price;
  65  |       return Number(payable) >= 1;
  66  |     });
> 67  |     expect(paidTemplate, "At least one active paid template is required").toBeTruthy();
      |                                                                           ^ Error: At least one active paid template is required
  68  |     const expectedPaise = Math.round(
  69  |       Number(
  70  |         paidTemplate.discount_price == null ? paidTemplate.price : paidTemplate.discount_price,
  71  |       ) * 100,
  72  |     );
  73  | 
  74  |     const createOrder = await request.post("/api/payments/razorpay/order", {
  75  |       headers: { Authorization: `Bearer ${accessToken}` },
  76  |       data: { templateId: paidTemplate.id },
  77  |     });
  78  |     expect(createOrder.status()).toBe(200);
  79  |     const checkout = await createOrder.json();
  80  |     purchaseId = checkout.purchaseId;
  81  |     expect(checkout).toMatchObject({
  82  |       provider: "razorpay",
  83  |       testMode: true,
  84  |       keyId: razorpayKeyId,
  85  |       amount: expectedPaise,
  86  |       currency: "INR",
  87  |     });
  88  |     expect(checkout.orderId).toMatch(/^order_/);
  89  | 
  90  |     const basic = Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString("base64");
  91  |     const providerOrder = await request.get(
  92  |       `https://api.razorpay.com/v1/orders/${checkout.orderId}`,
  93  |       { headers: { Authorization: `Basic ${basic}` } },
  94  |     );
  95  |     expect(providerOrder.ok()).toBeTruthy();
  96  |     expect(await providerOrder.json()).toMatchObject({
  97  |       id: checkout.orderId,
  98  |       amount: expectedPaise,
  99  |       currency: "INR",
  100 |       receipt: `p_${purchaseId}`,
  101 |       notes: {
  102 |         purchase_id: purchaseId,
  103 |         user_id: userId,
  104 |         template_id: paidTemplate.id,
  105 |       },
  106 |     });
  107 | 
  108 |     const forged = await request.post("/api/payments/razorpay/verify", {
  109 |       headers: { Authorization: `Bearer ${accessToken}` },
  110 |       data: {
  111 |         purchaseId,
  112 |         razorpay_order_id: checkout.orderId,
  113 |         razorpay_payment_id: "pay_forged_test_value",
  114 |         razorpay_signature: "0".repeat(64),
  115 |       },
  116 |     });
  117 |     expect(forged.status()).toBe(400);
  118 |     expect((await forged.json()).error).toContain("signature verification failed");
  119 | 
  120 |     const pending = await request.get(
  121 |       `${supabaseUrl}/rest/v1/purchases?id=eq.${purchaseId}&select=status,user_id`,
  122 |       { headers: serviceHeaders },
  123 |     );
  124 |     const pendingPurchase = (await pending.json())[0];
  125 |     expect(pendingPurchase.status).toBe(`pending_payment:${checkout.orderId}`);
  126 |     expect(pendingPurchase.user_id).toBe(userId);
  127 |   } finally {
  128 |     if (purchaseId) {
  129 |       await request.delete(`${supabaseUrl}/rest/v1/purchases?id=eq.${purchaseId}`, {
  130 |         headers: serviceHeaders,
  131 |       });
  132 |     }
  133 |     if (userId) {
  134 |       await request.delete(`${supabaseUrl}/auth/v1/admin/users/${userId}`, {
  135 |         headers: serviceHeaders,
  136 |       });
  137 |     }
  138 |   }
  139 | });
  140 | 
  141 | test("Razorpay webhook rejects an invalid signature", async ({ request }) => {
  142 |   const response = await request.post("/api/payments/razorpay/webhook", {
  143 |     headers: { "x-razorpay-signature": "0".repeat(64) },
  144 |     data: {
  145 |       event: "payment.captured",
  146 |       payload: { payment: { entity: { id: "pay_forged", order_id: "order_forged" } } },
  147 |     },
  148 |   });
  149 |   expect(response.status()).toBe(401);
  150 |   expect(await response.json()).toEqual({ error: "Invalid webhook signature" });
  151 | });
  152 | 
```