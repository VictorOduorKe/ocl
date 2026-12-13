# Deployment

For production deployment on cPanel, use the repository-specific [cPanel deployment guide](./CPANEL_DEPLOYMENT.md) and its [deployment checklist](./CPANEL_DEPLOYMENT_CHECKLIST.md).

The guide replaces earlier generic commands that do not match this repository. In particular, do not run the demo `DatabaseSeeder` on a production database, do not expose the Laravel project root as a document root, and do not assume a queue worker or public storage symlink is needed.

The current contact and subscription emails are sent synchronously. Configure and verify a production SMTP provider; a queue worker is not needed for those messages.
