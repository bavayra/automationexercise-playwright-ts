# Automation Exercise — Playwright & TypeScript Test Suite

End-to-end (E2E) and REST API test automation framework for [automationexercise.com](https://automationexercise.com/), built with **Playwright** and **TypeScript** using the **Page Object Model (POM)** pattern.

The project demonstrates a hybrid testing approach: using REST API clients for fast, reliable test data setup and cleanup while validating critical user journeys through the browser.

## Tech Stack

- **Playwright Test** — E2E & API testing framework
- **TypeScript** — strict static typing for pages, payloads, and API responses
- **Node.js** — runtime environment

## Key Features

- **Page Object Model (POM):** UI locators and actions are encapsulated in dedicated page classes under `pages/`.
- **Hybrid API + UI Testing:** Accounts are created and cleaned up via `AuthApiClient` inside `try ... finally` blocks instead of slow UI registration in every test.
- **Strict Test Isolation:** Randomized test data via `userFactory.ts` and `payment.ts` prevents state collisions between runs.
- **Real-World Browser Scenarios:** Covers file uploads, native JS `dialog` handling, invoice downloads with file integrity checks, cookie/consent banner dismissal, and guest-to-authenticated cart synchronization.
- **REST API Validation:** Verifies response schemas, status codes (`200`, `201`, `400`, `404`, `405`), and full account lifecycle (create → login → delete → verify deleted).

## Project Structure

```text
├── api/                        # API clients (AuthApiClient, ProductsApiClient)
├── pages/                      # Page Object classes (ProductsPage, CartPage, etc.)
├── test-data/                  # Factories and test fixtures (userFactory, payment, files)
├── tests/
│   ├── api/                    # REST API test specs
│   ├── e2e/                    # End-to-end UI test specs
│   └── helpers/                # Shared UI helpers (e.g., consent banner handler)
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

## Test Coverage

### REST API Tests (`tests/api/`)
- **API-01:** `GET /api/productsList` — non-empty list and schema validation
- **API-02a / 02b:** `POST /api/searchProduct` — valid query and missing parameter (`400`)
- **API-03:** Account lifecycle — create (`201`), verify login (`200`), delete (`200`), verify deleted (`404`)
- **API-04:** `PUT /api/brandsList` — unsupported method (`405`)

### End-to-End Tests (`tests/e2e/`)
- **Auth (`auth.spec.ts`):** Register user (UI), login with valid/invalid credentials, logout, register with existing email
- **Products (`products.spec.ts`):** Search products (positive & negative), add searched product to cart, view category products, search & verify cart persistence after login
- **Cart (`cart.spec.ts`):** Empty cart state, single & multiple products price/quantity/total verification, remove item, remove last item
- **Checkout (`checkout.spec.ts`):** Login before checkout & place order, download invoice and verify non-empty file
- **Contact (`contact.spec.ts`):** Submit Contact Us form with file attachment and alert dialog handling

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm

### Installation
```bash
npm install
npx playwright install
```

## Running Tests

```bash
# Type check
npx tsc --noEmit

# Run all tests (API + E2E)
npx playwright test

# Run only E2E tests
npx playwright test tests/e2e

# Run only API tests
npx playwright test tests/api

# Run a specific test by name
npx playwright test -g "E2E-17"

# Run in headed mode (visible browser)
npx playwright test -g "E2E-17" --headed

# Open the HTML test report
npx playwright show-report
```