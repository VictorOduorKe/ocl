# Automated Email Delivery Audit

**Audit date:** 2026-12-13

## Scope

Reviewed the contact enquiry and both subscription mail workflows, their Laravel mail configuration, message templates, delivery status records, and automated tests.

## Findings and changes

- The local `backend/.env` selected `MAIL_MAILER=array`. That transport does not deliver externally, but `Mail::send()` returns normally, so callers could report success and record a message as sent.
- The runtime mailer is now configured as SMTP with the configured host, credentials, and port 587. `MAIL_SCHEME=smtp` is set for STARTTLS-capable SMTP connections. Secrets are not included in this report.
- Added `EmailDeliveryService` to reject invalid recipients and non-delivery transports (`array`, `log`, `null`, or a failover chain containing one) outside PHPUnit. Actual transport exceptions propagate to Laravel's exception handler.
- Contact and newsletter delivery failures now create `FAILED` delivery records where that ledger is used, then rethrow the original error. The API no longer returns a success response when sending fails.
- Subscription verification tokens are cleared only after their confirmation email sends successfully. If delivery fails, the verification link can be retried. Unsubscribe actions remain applied, but a failed confirmation returns an error.
- Updated the environment template and deployment guidance; current email sending is synchronous, so a queue worker is not needed for these messages.

## Automated coverage

`tests/Feature/AutomatedEmailDeliveryTest.php` exercises failed delivery for contact submissions, initial subscription verification, subscription activation, unsubscribe confirmations, and both legacy verification/unsubscribe routes. It checks for HTTP 500 responses, failed delivery records where applicable, and retryable verification tokens.

Results:

- Mail failure-path and existing mail workflow tests: **15 passed, 85 assertions**.
- Full backend suite: **92 passed, 1 failed, 799 assertions**. The remaining failure is `Article4ThematicAreasTest::test_public_api_endpoints_return_article_4_content`, which expected three thematic areas but received two. It also fails when run alone and is unrelated to email.
- PHP syntax checks pass for all changed PHP files.
- A non-delivery transport probe outside PHPUnit raised the expected `RuntimeException` without attempting to send a message.

## Delivery verification limitation

No live SMTP message was sent. The configured SMTP transport and credential presence were checked without printing credential values, but provider authentication, acceptance, inbox delivery, and spam filtering remain unverified. A controlled end-to-end test using an authorized test mailbox is still required to confirm those external steps.
