/**
 * Resolves the referral / attribution value for a donation checkout.
 *
 * Priority:
 *   1. an explicit `?referral=` link parameter (existing behavior),
 *   2. a `?utm_source=` campaign tag,
 *   3. the browser's `document.referrer` — but only when it points at
 *      another site. Same-origin referrers (SPA navigation within
 *      polls.pizza) and Stripe's checkout redirect carry no attribution
 *      and are discarded.
 */

/** Hosts that never count as an external referral. */
const NON_REFERRAL_HOSTS = ["polls.pizza", "www.polls.pizza", "checkout.stripe.com"];

/** Returns `documentReferrer` only when it points at an external site. */
export const externalReferrer = (documentReferrer: string): string => {
  if (!documentReferrer) return "";
  try {
    const { hostname } = new URL(documentReferrer);
    if (NON_REFERRAL_HOSTS.includes(hostname.toLowerCase())) return "";
    return documentReferrer;
  } catch {
    // Not a parseable URL — no attribution value.
    return "";
  }
};

/**
 * The referral value to attach to a checkout, from a route query.
 * Empty string when nothing usable is available (matches the
 * `referral || ""` behavior the pages used before).
 */
export const referralFromQuery = (query?: Record<string, unknown>, documentReferrer: string = typeof document !== "undefined" ? document.referrer : ""): string => {
  const referral = query?.referral;
  if (referral) return String(referral);

  const utmSource = query?.utm_source;
  if (utmSource) return String(utmSource);

  return externalReferrer(documentReferrer);
};
