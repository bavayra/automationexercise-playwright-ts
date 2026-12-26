# AutomationExercise Playwright TypeScript Test Suite

End-to-end (UI) and REST API test suite for [automationexercise.com](https://automationexercise.com/) built with **Playwright** and **TypeScript**, structured around the Page Object Model (POM), API-backed test data lifecycle, and ad/consent mitigation helpers.

## Architecture

* **Page Objects (`pages/`)**: `LoginSignupPage`, `SignupPage`, `ProductsPage`, `CartPage`, `CheckoutPage`, `PaymentPage`, `ContactUsPage`
* **API Clients (`api/`)**: `AuthApiClient` (account creation, login verification, deletion) and `ProductsApiClient` (catalog, search, method checks)
* **Test Data & Factories (`test-data/`)**: `userFactory` (`createRandomUser`) and `payment` (`createTestPaymentData`)
* **Test Helpers (`tests/helpers/` or `e2e/helpers/`)**: `blockAds` (route aborting + CSS hiding for ad frames/overlays) and `dismissConsentBanner`
* **Specs**:
  * **E2E**: `auth.spec.ts` (`E2E-01`, `E2E-09`–`E2E-12`), `products.spec.ts` (`E2E-02a`, `E2E-02b`, `E2E-03`, `E2E-16`, `E2E-17`), `cart.spec.ts` (`E2E-04`–`E2E-08`), `checkout.spec.ts` (`E2E-14`–`E2E-15`), `contact.spec.ts` (`E2E-13`)
  * **API**: `account.api.spec.ts` (`API-03`), `products.api.spec.ts` (`API-01`, `API-02a`, `API-02b`, `API-04`)

## Key Engineering Practices

* **Hybrid setup & cleanup**: Tests create temporary accounts via `AuthApiClient` and clean them up in `try...finally` blocks to reduce UI setup time and avoid leftover state.
* **Cross-browser coverage**: Configured to run across Chromium, Firefox, and WebKit.
* **Ad & consent resilience**: `blockAds()` intercepts known ad domains and injects CSS to prevent click interception during checkout and cart flows; `dismissConsentBanner()` handles CMP prompts when present.

## Setup & Running Tests

Install dependencies and browsers:

```bash
npm ci
npx playwright install
```

Run the full suite:

```bash
npx playwright test
```

Reproduce flaky/rate-limited runs sequentially with traces and HTML report:

```bash
npx playwright test --workers=1 --retries=1 --trace=retain-on-failure
npx playwright show-report
```

> Note: If opening the HTML report from WSL2/Windows fails with `ERR_CONNECTION_REFUSED` on `localhost`, bind an explicit host/port (for example, `npx playwright show-report --host 127.0.0.1 --port 9323`) or verify proxy/loopback settings.

## Known Environment Limitations & How to Interpret Failures

This suite targets **automationexercise.com**, a shared public demo environment rather than an isolated staging cluster. Under parallel execution or peak traffic, failures can originate from infrastructure rather than test logic:

* **Cloudflare 520 / "unknown error"**: Transient origin/proxy errors returning HTML error pages instead of expected UI states or JSON responses (for example, `SyntaxError: Unexpected token '<' ... is not valid JSON` in `AuthApiClient`).
* **"This website is under heavy load (queue full)"**: Server-side queue throttling causing missing headings, stalled navigations, or timeouts on locators after form/cart actions.
* **Third-party ad overlays**: Dynamic interstitials or iframes that slip past domain/CSS blocking can occasionally intercept pointer events until `blockAds` / selector rules are updated.

### Triage Checklist

1. **Check the failure screenshot & trace first**: Confirm whether the screenshot shows a Cloudflare `520` page or `queue full` banner before suspecting a product/selector regression.
2. **Re-run in isolation (`--workers=1`)**: Rule out contention caused by multi-browser parallelism.
3. **Separate infra noise from real defects**: Treat `520` / `queue full` on an unchanged public demo as environment instability; treat deterministic locator/assertion mismatches on a clean `200` render as actual test or app issues.