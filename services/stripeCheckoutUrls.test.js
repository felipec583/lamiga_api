import assert from "node:assert/strict";
import test from "node:test";
import { buildStripeCheckoutRedirectUrls } from "./stripeCheckoutUrls.js";

test("web checkout URLs omit from=app", () => {
  const urls = buildStripeCheckoutRedirectUrls({
    successBaseUrl: "https://shop.example/order-success.html",
    cancelBaseUrl: "https://shop.example/order-cancelled.html",
    orderId: 12,
    mobileClient: false,
  });
  assert.equal(
    urls.successUrl,
    "https://shop.example/order-success.html?order_id=12&session_id={CHECKOUT_SESSION_ID}",
  );
  assert.equal(urls.cancelUrl, "https://shop.example/order-cancelled.html?order_id=12");
  assert.doesNotMatch(urls.successUrl, /from=app/);
});

test("mobile checkout URLs include from=app on success and cancel", () => {
  const urls = buildStripeCheckoutRedirectUrls({
    successBaseUrl: "https://shop.example/order-success.html",
    cancelBaseUrl: "https://shop.example/order-cancelled.html",
    orderId: 12,
    mobileClient: true,
  });
  assert.match(urls.successUrl, /from=app/);
  assert.match(urls.cancelUrl, /from=app/);
  assert.match(urls.successUrl, /order_id=12/);
});