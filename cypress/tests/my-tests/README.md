# Cypress E2E Automation – Real World App

Automated end-to-end tests for the [Cypress Real World App](https://github.com/cypress-io/cypress-realworld-app), converted from a manual QA test case workbook (Excel).

## How to run

```bash
yarn install
yarn dev                # app on :3000, API on :3001
yarn cypress:open       # second terminal → E2E Testing
yarn cypress run --spec "cypress/tests/my-tests/**"   # headless
```

Seeded test user: `Heath93` / `s3cret` (local demo data only).

## Coverage

| Module         | Automated | Failed (bug) | N/A | In progress | Extra tests |
|----------------|-----------|--------------|-----|-------------|-------------|
| Authentication | 9 / 10    | 1 (BUG-001)  | –   | –           | 2           |
| Registration   | 5 / 8     | 1 (BUG-002)  | 1   | 1 (REG-008) | 2           |

- **REG-004 is N/A:** the sign-up form has no email field.
- **AUTH-008** is data-driven: one test per protected URL (6 URLs).
- **Extra tests** check both sides of the 4-character password limit and all empty sign-up fields.

## Defects and observations

| ID      | Finding | Severity |
|---------|---------|----------|
| BUG-001 | No validation message for empty password on Sign In page (Sign Up does show one) | Low |
| BUG-002 | Sign-up accepts an existing username: no error, the new account can't log in, and a duplicate user is created in the database | High |
| Observation | Weak password policy: only 4+ characters required (`1234` is accepted) | Recommendation |

Tests for known bugs assert the **expected** behavior and are skipped with a reference to the bug.

## Key practices

- **Every test must be able to fail:** I break each test on purpose and check which line turns red.
- **Stable selectors:** `data-test` attributes, and input ids (`#username`) where `data-test` sits on a wrapper `<div>`.
- **Check both sides:** e.g. after logout, the sign-in form is visible **and** logged-in elements are gone.
- **A redirect isn't proof:** after registering, the test logs in as the new user to confirm the account works.
- **Unique test data:** `` `testuser_${Date.now()}` `` for tests that create users.
- **Reuse team code:** the existing `cy.login()` and `cy.getBySel()` commands, used only for setup.
- **Explore first:** each module is checked against the real app before automating.

## Next steps

- Finish REG-008 (onboarding) and automate REG-005
- Add a `fillSignupForm()` helper to remove repeated sign-up steps
- Continue with Dashboard, Money Transfers and the other modules
