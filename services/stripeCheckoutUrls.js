function appendCheckoutSessionQueryUrl(baseUrl, queryPart) {
  const separator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${separator}${queryPart}`;
}

export function buildStripeCheckoutRedirectUrls({
  successBaseUrl,
  cancelBaseUrl,
  orderId,
  mobileClient,
}) {
  let successUrl = appendCheckoutSessionQueryUrl(successBaseUrl, `order_id=${orderId}`);
  successUrl = appendCheckoutSessionQueryUrl(
    successUrl,
    "session_id={CHECKOUT_SESSION_ID}",
  );
  let cancelUrl = appendCheckoutSessionQueryUrl(cancelBaseUrl, `order_id=${orderId}`);

  if (mobileClient) {
    successUrl = appendCheckoutSessionQueryUrl(successUrl, "from=app");
    cancelUrl = appendCheckoutSessionQueryUrl(cancelUrl, "from=app");
  }

  return { successUrl, cancelUrl };
}