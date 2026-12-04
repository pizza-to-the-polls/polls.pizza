import { externalReferrer, referralFromQuery } from "./referral";

describe("externalReferrer", () => {
  it.each(["https://t.co/abc123", "https://go.bsky.app/feed", "https://example.org/article"])("keeps external referrer %s", ref => {
    expect(externalReferrer(ref)).toBe(ref);
  });

  it.each(["https://polls.pizza/", "https://www.polls.pizza/donate", "https://checkout.stripe.com/pay/cs_test"])("drops non-attribution referrer %s", ref => {
    expect(externalReferrer(ref)).toBe("");
  });

  it("drops empty and malformed referrers", () => {
    expect(externalReferrer("")).toBe("");
    expect(externalReferrer("not a url")).toBe("");
  });
});

describe("referralFromQuery", () => {
  it("prefers an explicit ?referral= parameter", () => {
    expect(referralFromQuery({ referral: "newsletter" }, "https://t.co/x")).toBe("newsletter");
  });

  it("falls back to ?utm_source=", () => {
    expect(referralFromQuery({ utm_source: "substack" }, "https://t.co/x")).toBe("substack");
  });

  it("falls back to the external document referrer", () => {
    expect(referralFromQuery(undefined, "https://t.co/x")).toBe("https://t.co/x");
  });

  it("ignores a same-site referrer (SPA navigation)", () => {
    expect(referralFromQuery(undefined, "https://polls.pizza/")).toBe("");
  });

  it("ignores a Stripe checkout referrer (post-payment reload)", () => {
    expect(referralFromQuery({}, "https://checkout.stripe.com/pay/cs_test")).toBe("");
  });

  it("returns empty string with no query and no referrer", () => {
    expect(referralFromQuery(undefined, "")).toBe("");
  });
});
