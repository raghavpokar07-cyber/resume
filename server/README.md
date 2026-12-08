# Portfolio API

## Start

1. Copy `.env.example` to `.env`.
2. Set SMTP details in `.env` to enable contact-form email delivery.
3. Optionally configure MongoDB and a strong admin password hash for database-backed admin features.
4. Run `npm run server`.

The public portfolio and contact form require no visitor account. The contact API emails submissions directly and does not store them or require MongoDB. Without SMTP configuration, it returns an explicit error instead of reporting a false success.

## Generate an admin password hash

```bash
node -e "console.log(require('bcryptjs').hashSync('replace-with-a-strong-password',12))"
```
