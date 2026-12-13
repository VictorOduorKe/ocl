# Email Subscriptions & Double Opt-in Architecture
## Open Civic AI Lab (CivicWatch AI Kenya)

**Document Reference**: `docs/EMAIL_SUBSCRIPTIONS.md`  
**Status**: Production Ready  
**Last Updated**: November 2026  

---

### 1. Overview
The Public Email Subscription System powers sovereign communication between Open Civic AI Lab and Kenyan citizens. It enforces strict compliance with the Kenya Data Protection Act 2019 via:
- Explicit consent collection.
- Cryptographic double opt-in verification tokens (48-hour lifespan).
- High-entropy, unguessable unsubscribe tokens allowing self-service category management and instant unsubscribe without password authentication.
- Administrative subscriber registry, category management, suppression, and CSV export.

---

### 2. Subscription Categories
Default categories seeded into `subscription_categories`:

1. **Organisational Alerts** (`organisational-alerts`): Urgent civic bulletins and national advisories.
2. **Public Participation** (`public-participation`): County budget hearings, legislative memorandums, citizen petitions.
3. **Programmes and Activities** (`programmes-and-activities`): Article 4 project launches, community workshops, AI lab reports.
4. **Events and Invitations** (`events-and-invitations`): Townhalls, webinars, hackathons.
5. **News and Announcements** (`news-and-announcements`): Monthly newsletters, research papers, technology releases.

---

### 3. Lifecycle & Verification Flow

```
1. Citizen Enters Email in Footer Form (NewsletterSubscriptionForm)
   + Selects target categories (or defaults to all)
   + Ticks explicit consent checkbox
   |
2. POST /api/subscriptions/subscribe
   + Generates 64-char cryptographic verification_token
   + Generates 64-char unguessable unsubscribe_token
   + Sets status to 'PENDING_VERIFICATION' with expires_at (48h)
   + Attaches categories in email_subscriber_category pivot
   + Logs delivery record in email_delivery_records
   + Dispatches SubscriptionConfirmationMail (Blade: emails.subscription_confirmation)
   |
3. Citizen Clicks Verification Link in Email
   + Link: /subscriptions/verify/{token}
   + Calls GET /api/subscriptions/verify/{token}
   + Validates token expiry and transitions status to 'ACTIVE'
   + Dispatches SubscriptionActivatedMail
   |
4. Citizen Preferences / Unsubscribe
   + Link: /subscriptions/manage/{unsubscribe_token}
   + Citizen can toggle category preferences (PUT /api/subscriptions/manage/{token})
   + Or click instant unsubscribe (POST /api/subscriptions/unsubscribe/{token})
```

---

### 4. Database Schema

#### `subscription_categories`
- `id`, `name`, `slug`, `description`, `display_order`, `is_active`, timestamps.

#### `email_subscribers`
- `id`, `email`, `status` (`PENDING_VERIFICATION`, `ACTIVE`, `UNSUBSCRIBED`, `BOUNCED`), `verification_token`, `verification_token_expires_at`, `verified_at`, `unsubscribe_token`, `consent_recorded_at`, `consent_ip`, `consent_user_agent`, timestamps.

#### `email_subscriber_category`
- `subscriber_id`, `category_id`, timestamps.

#### `email_delivery_records`
- `id`, `subscriber_id`, `recipient_email`, `mailable_class`, `subject`, `status` (`QUEUED`, `SENT`, `FAILED`), `error_message`, `sent_at`, timestamps.

---

### 5. Administrative Management (`/admin/subscribers`)
- **Subscriber Registry**: View subscriber list with category tags and verification status.
- **Filters**: Filter by category, status, and email search.
- **Suppression Control**: Instantly mark subscribers as active or suppressed/unsubscribed.
- **CSV Export**: One-click download of filtered subscriber callsheets for external broadcast systems.
- **Category Manager**: Add new alert topics or disable existing ones.

