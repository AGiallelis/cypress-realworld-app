# Cypress E2E Automation – Real World App

**Status:** Authentication complete (10/10 workbook cases covered: 9 automated, 1 failing on [BUG-001](#defects-found)). Registration nearly complete (5 automated, 1 N/A, 1 failing on [BUG-002](#defects-found), REG-008 in progress). 4 extra tests and 1 security observation.

This folder contains my automated end-to-end tests for the **Cypress Real World App (RWA)**.
The goal of this project is to convert manual QA test cases into reliable, maintainable Cypress tests, while learning Cypress and good test automation practices along the way.

## About

- **Application under test:** [Cypress Real World App](https://github.com/cypress-io/cypress-realworld-app), a demo payment application
- **Source of test cases:** Manual QA test case workbook (Excel), covering ~90 test cases across 10 modules
- **Tool:** Cypress (E2E testing)
- **Language:** TypeScript

## Project structure

```
cypress/
└── tests/
    └── my-tests/
        ├── auth.spec.ts           # Authentication tests (AUTH-xxx)
        ├── registration.spec.ts   # Registration tests (REG-xxx)
        └── README.md       # This file
```

My tests live in their own folder so they stay separate from the example tests that ship with the RWA repository.

## How to run

**Prerequisites:** Node.js and Yarn installed.

1. Install dependencies and start the application (frontend on port `3000`, backend on port `3001`):

   ```bash
   yarn install
   yarn dev
   ```

2. In a second terminal, open the Cypress Test Runner:

   ```bash
   yarn cypress:open
   ```

   Choose **E2E Testing**, pick a browser, and select `auth.spec.ts`.

3. Or run only my tests in headless mode:

   ```bash
   yarn cypress run --spec "cypress/tests/my-tests/**"
   ```

**Test data:** tests use the seeded user `Heath93` (password `s3cret`) that comes with the RWA development database. These credentials are for local demo data only.

## Test coverage

| Test ID  | Scenario                       | Type                  | Status         |
|----------|--------------------------------|-----------------------|----------------|
| AUTH-001 | Login with valid credentials   | Positive / Functional | ✅ Automated   |
| AUTH-002 | Login with invalid username    | Negative / Functional | ✅ Automated   |
| AUTH-003 | Login with invalid password    | Negative / Functional | ✅ Automated   |
| AUTH-004 | Login with empty username      | Validation            | ✅ Automated   |
| AUTH-005 | Login with empty password      | Validation            | ❌ Failed – [BUG-001](#defects-found) (test skipped) |
| AUTH-006 | Login with both fields empty   | Validation            | ✅ Automated (password message check pending [BUG-001](#defects-found)) |
| AUTH-007 | Logout from application        | Positive / Functional | ✅ Automated   |
| AUTH-008 | Open protected page after logout | Security            | ✅ Automated (6 URLs, data-driven) |
| AUTH-009 | Refresh page after login       | Session               | ✅ Automated   |
| AUTH-010 | Verify password field masking  | UI / Security         | ✅ Automated   |

### Extra tests (not in the original workbook)

I added these boundary tests after noticing the rule *"Password must contain at least 4 characters"*. They use their own IDs so they don't get mixed up with the workbook's test case IDs.

| Test ID        | Scenario                                      | Type     | Status       |
|----------------|-----------------------------------------------|----------|--------------|
| AUTH-EXTRA-001 | Password with 3 characters is rejected        | Boundary | ✅ Automated |
| AUTH-EXTRA-002 | Password with exactly 4 characters is accepted | Boundary | ✅ Automated |

### Registration

Before writing any code I explored `/signup` and compared it with the workbook. The form has five fields: first name, last name, username, password and confirm password (no email field).

| Test ID | Scenario                                   | Type                      | Status |
|---------|--------------------------------------------|---------------------------|--------|
| REG-001 | Register with valid user information       | Positive / Functional     | ✅ Automated |
| REG-002 | Register with empty first name             | Validation                | ✅ Automated |
| REG-003 | Register with empty last name              | Validation                | ✅ Automated |
| REG-004 | Register with invalid email                | Validation                | ➖ N/A: the sign-up form has no email field |
| REG-005 | Register with existing username            | Negative / Business rule  | ❌ Failed – [BUG-002](#defects-found) (found manually; automation planned) |
| REG-006 | Register with mismatched passwords         | Validation                | ✅ Automated |
| REG-007 | Register with weak password                | Security / Validation     | ✅ Automated ([observation](#observations)) |
| REG-008 | Register with valid information and confirm | Positive / Functional    | 🚧 In progress |

**Extra registration tests**

| Test ID        | Scenario | Status |
|----------------|----------|--------|
| REG-EXTRA-001  | All required fields show a validation message when left empty | ✅ Automated |
| REG-EXTRA-002  | Password with exactly 4 characters is accepted (registers, then logs in as the new user) | ✅ Automated |

**Password policy (documented for REG-007):** minimum 4 characters, no complexity rules. `abc` is rejected with "Password must contain at least 4 characters"; `abcd`, `1234` and `aaaa` are accepted. The mismatch message ("Password does not match") appears whichever field is typed first, and disappears once the passwords are corrected.

## Defects found

### BUG-001: No validation message shown for empty password on Sign In page

| Field       | Details |
|-------------|---------|
| Test case   | AUTH-005 |
| Severity    | Low (no functional or security impact; the Sign In button stays disabled) |
| Environment | Local (`http://localhost:3000`) |

**Steps to reproduce**
1. Open `http://localhost:3000/signin`
2. Enter `Heath93` in the Username field
3. Click inside the Password field
4. Without typing anything, click outside the Password field

**Expected result:** a required-field validation message is shown below the Password field, consistent with the Username field ("Username is required").

**Actual result:** no validation message is shown below the Password field. The Sign In button is disabled with no explanation to the user.

**Notes:** the Sign Up page already shows "Enter your password" for an empty password field, so the Sign In page is inconsistent with the rest of the app.

**Automation:** reproduced by test AUTH-005, which is marked `it.skip` with a reference to BUG-001 until the defect is fixed. The test asserts the *expected* behavior, so it was not changed to pass.

### BUG-002: Sign-up accepts an existing username without error, and the new account cannot log in

| Field       | Details |
|-------------|---------|
| Test case   | REG-005 |
| Severity    | High (a second user record with an existing username is created, which breaks data integrity in a payment app; the user also gets no error and believes registration succeeded) |
| Environment | Local (`http://localhost:3000`) |

**Steps to reproduce**
1. Open `http://localhost:3000/signup`
2. Register with username `dupe_test1` and password `aaaa1234` (other fields filled in validly)
3. Sign in with `dupe_test1` / `aaaa1234`, then sign out
4. Open `http://localhost:3000/signup` again
5. Register with the same username `dupe_test1` and a different password `bbbb1234`
6. On the sign-in page, enter `dupe_test1` / `bbbb1234` and click Sign In

**Expected result:** at step 5, registration is blocked and an error explains that the username is already taken.

**Actual result:** at step 5, no error is shown and the user is redirected to `/signin` as if registration succeeded. At step 6, login fails with "Username or password is invalid".

**Notes**
- Confirmed in the database: a second user record with username `dupe_test1` was created at step 5.
- The original account is not affected: `dupe_test1` / `aaaa1234` still signs in and out normally.
- Follow-up: check the data isolation tests (HOME-007, SEC-001) with these two users, e.g. which account receives a transfer to `dupe_test1`.

## Observations

Findings that are not bugs (the app does what is specified) but are worth raising with the product owner.

- **Weak password policy (REG-007):** only 4+ characters are required, so passwords like `1234` or `aaaa` are accepted. For a payment app I recommend stronger rules (e.g. minimum 8 characters with mixed character types).

## Approach

**Stable selectors.** I prefer `data-test` attributes (e.g. `[data-test="signin-username"]`) over CSS classes or HTML structure. These attributes exist only for testing, so the tests don't break when the design changes. I also keep selectors as simple as possible (no `> div` chains).

**Know which element you are selecting.** In this app the `data-test` attribute of a form field sits on the wrapper `<div>`, not on the `<input>` itself. `.type()` still works (Cypress clicks the wrapper, which focuses the input), but `.focus()` fails on a `<div>`, and `have.value` on a `<div>` is always empty. For these cases I target the input directly by its stable id (e.g. `#username`, `#password`), and the validation messages by their ids (e.g. `#username-helper-text`).

**Every test must be able to fail.** For each assertion I ask: *"If the application were broken, would this test turn red?"* I verify this by breaking the test on purpose. For example, I run the valid-login test with a wrong password and confirm that it fails. This is how I caught an early assertion (`cy.url().should('include', '/')`) that always passed, because every URL contains `/`.

**Assert what the user sees.** I don't rely only on the URL. After a successful login I check that the user's username is visible in the side navigation and shows the correct user (`@Heath93`), which only appears for an authenticated user.

**Check both sides.** Negative tests prove the user stayed out: the URL still contains `/signin`, the error message is visible, and elements that only exist for logged-in users (like `sidenav-username`) do not exist (`not.exist`).

**Choosing the right assertion.** I learned to tell apart similar checks:
- `not.be.visible`: the element exists but is hidden
- `not.exist`: the element is not in the page at all
- `contain` checks text content, while `have.value` checks what is typed in an input field

**Disabled is not the same as "looks grey".** For validation tests I don't click the Sign In button. Cypress cannot click a disabled element, and the real requirement is that the user *cannot* submit. So I assert `be.disabled`, plus the exact validation message below the field.

**Boundary Value Analysis.** Bugs often hide exactly at limits (e.g. `> 4` instead of `>= 4`). For the 4-character password rule I test both sides of the boundary: 3 characters must be rejected, and exactly 4 must be accepted.

**Tests describe expected behavior, not current behavior.** When the app didn't match the workbook (AUTH-005), I didn't change the test to make it pass. I kept the expected assertion, logged a defect, and skipped the test with a comment that references the bug.

**Reuse the team's commands, and only for setup.** Before writing a custom command I check `cypress/support/commands.ts`. The team already has `cy.login()` and `cy.getBySel()`, so I reuse them instead of creating duplicates (a second `login` command would also overwrite theirs). I use `cy.login()` only where login is a setup step, such as AUTH-007 (Logout). Where the login form itself is under test (AUTH-001 to AUTH-006), I keep the steps visible in the test. `cy.login()` waits for the login API response but doesn't assert success, so my tests still check it.

**Shared setup with `beforeEach`.** Every authentication test starts on `/signin`, so `cy.visit('/signin')` lives in a `beforeEach` instead of being repeated in every test.

**Keep known gaps visible.** AUTH-006 checks everything that works today (username message, disabled button). The password-message assertion is left out with a `TODO` comment that references BUG-001, so it isn't forgotten.

**Data-driven tests.** AUTH-008 checks 6 protected URLs (`/user/settings`, `/bankaccounts`, `/notifications`, `/transaction/new`, `/contacts`, `/personal`). The URLs live in one array, and `forEach` generates a separate test for each one, so the report shows exactly which URL failed, and a new page only needs one new line in the list.

**Check the result, not the status code.** This is a single-page app: the server returns status 200 for every route, and the redirect to `/signin` happens in the browser. So `failOnStatusCode` proves nothing about access. After `cy.visit(url)` the test checks the URL, the sign-in form, and that no logged-in element exists.

**Know which assertion caught the failure.** When I break a test on purpose, I check *which line* turns red, not only *whether* it does. In AUTH-008 the first experiment failed on a check before `cy.visit`, which proved nothing about the protected URL. Only after removing the whole logout block did it fail on the redirect check after the visit, which is the real proof.

**Breaking a session on purpose.** AUTH-009 reloads the page after login (`cy.reload(true)`, which bypasses the cache) and checks the user is still signed in. To prove the test can fail, I ran `cy.clearCookies()` before the reload: the session was lost, the app sent me back to `/signin`, and the test turned red.

**Test the cause, not the pixels.** Cypress reads page data, not what is drawn on screen: after typing, `have.value` on the password field returns the real password, not dots. So AUTH-010 checks the cause of the masking, `type="password"` on the input. As a sanity check, the same assertion on the username field fails, because it has `type="text"`.

**Automation doesn't replace manual checks.** Cypress assertions retry until they pass, so they check the final state. If protected data flashed for half a second before the redirect, the test would likely still pass. I confirmed manually that nothing is shown, not even briefly.

**Explore before automating.** For a new module I first check the real app against the workbook, because the workbook was written without knowing exactly what this RWA version contains. A case that cannot apply is marked **N/A with evidence** (REG-004: no email field on the form), not silently skipped.

**Investigate a bug until it is precise.** For BUG-002 I repeated the scenario with fresh, controlled data (`dupe_test1`, two different passwords), checked whether the original account still worked, and verified in the database that a duplicate record was really created. Each finding changed the severity: from "confusing" to a data integrity problem (High).

**Unique test data.** Tests that really create a user use a unique username per run (`` `testuser_${Date.now()}` ``). A fixed username would create duplicates on every run (see BUG-002). Tests where the form is never submitted can use a fixed value.

**A redirect is not proof of success.** BUG-002 showed that the app redirects to `/signin` even when registration silently fails. So REG-001 and REG-EXTRA-002 log in as the new user afterwards and check the onboarding dialog and the username in the side navigation.

**Bug or observation?** A bug is a deviation from a requirement. The weak password policy breaks no requirement in the workbook, so it is recorded as an observation with a recommendation, not as a defect.

**One boundary per test.** REG-007 (3 characters blocked) and REG-EXTRA-002 (4 characters accepted) are separate tests. If one fails, the other still runs, and the report shows which side of the limit broke.

**Security awareness.** AUTH-002 (wrong username) and AUTH-003 (wrong password) both expect the **same** generic message: *"Username or password is invalid"*. A different message for each case would let an attacker discover which accounts exist (*user enumeration*), so the identical message is itself a security check.

## What I learned

- How to map manual test steps to Cypress commands (`cy.visit`, `cy.get`, `.type`, `.click`, `.should`)
- How `cypress.config.ts` works, and the difference between **E2E** and **component** testing
- How to read glob patterns such as `cypress/tests/**/*.spec.{js,jsx,ts,tsx}`
- That a passing test isn't automatically a useful test, and how to test my tests
- How to troubleshoot the local environment (e.g. a port already in use)
- How to inspect the DOM to find the right element, and why the wrapper vs. input difference matters
- How to test validation with `.focus()` / `.blur()`, `be.disabled` and helper-text messages
- Boundary Value Analysis, and keeping test IDs traceable to the original test cases
- How to write a clear, reproducible bug report, and the difference between severity and priority
- How to read existing team code (custom commands, `cy.intercept` / `cy.wait`) before writing my own
- That a click alone proves nothing: after an action (e.g. logout), the test must check the result from both sides (sign-in form visible **and** logged-in elements gone)
- Using the Cypress docs to find commands on my own (e.g. `cy.reload()`)
- Session checks with `cy.reload()` and `cy.clearCookies()`, and attribute checks with `have.attr`
- Using unique test data with `Date.now()`, and why a redirect alone doesn't prove a registration worked
- The difference between a bug and an observation, and how to report each one
- `.clear()` to retype a field, and `be.enabled` / `be.disabled` to check the submit button
- Useful runner tools: `it.only` to focus on one test while working, `it.skip` to park a test with a reason

## Next steps

- Finish REG-008: complete every onboarding step and check the result
- Automate REG-005 to assert the expected behavior (it will fail until BUG-002 is fixed)
- Review the `have.value` assertions in AUTH-002/003 so they target the `<input>` elements (`#username`, `#password`)
- Re-enable AUTH-005 once BUG-001 is fixed
- Remove repeated sign-up steps with a helper (e.g. `fillSignupForm(...)`), since REG-001, 002, 003, 006, 007 and REG-EXTRA-002 all fill the same form
- Continue with Dashboard, Money Transfers and the other modules from the workbook
- Use `cy.intercept()` and `cy.request()` for API-level checks
