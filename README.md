# Raghav Pokar Portfolio

An editorial React portfolio for Raghav Pokar, backed by the existing Express and MongoDB API.

## Design direction

The portfolio follows the supplied black-and-gold reference: a dark editorial canvas, warm metallic highlights, glass-like surfaces, and responsive top navigation. The interactive Three.js digital ID card is the homepage (`/`) and is also available at `/id`; the full portfolio is at `/portfolio`. The card's QR code links to the portfolio. Project, contact, social, resume-status, and admin/API behavior remain part of the existing React/Express application.

Space Grotesk, Inter and IBM Plex Mono load from Google Fonts with system fallbacks. The source-by-source design research, access limitations, selected direction and performance/accessibility decisions are in [DESIGN-RESEARCH-2026.md](./DESIGN-RESEARCH-2026.md).

## Local development

Frontend:

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` for the digital ID card. `/id` is an alias for the card, and `/portfolio` opens the full portfolio.

Backend:

```bash
cp .env.example .env
npm run server
```

The portfolio is public: visitors can browse it and contact Raghav without creating an account or paying. The contact form sends email through SMTP and does not require MongoDB. Configure MongoDB only if database-backed admin project features are needed. Without it, those database APIs return an explicit `503`.

## Admin

`/admin` is a private owner-only dashboard; it is not required to browse the portfolio or send a contact message. Admin authentication requires `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` and `JWT_SECRET`.

Generate a bcrypt password hash:

```bash
node -e "console.log(require('bcryptjs').hashSync('replace-with-a-strong-password',12))"
```

Never commit `.env` or use the example as real credentials.

## Resume

The public resume PDF is served from `public/Raghav-Pokar-Resume.pdf` and is available from the portfolio's resume links.

## API

- `GET /api/health`
- `GET /api/projects`
- `GET /api/settings`
- `GET /api/socials`
- `GET /api/certificates`
- `POST /api/contact`
- `POST /api/admin/login`
- `POST /api/admin/projects`
- `PATCH /api/admin/projects/:id`
- `DELETE /api/admin/projects/:id`
- `POST /api/admin/certificates`
- `POST /api/admin/upload`
- `PUT /api/admin/settings/:key`

## Deployment

### Vercel

Deploy with build command `npm run build` and output directory `dist`. The contact form uses the `/api/contact` Vercel function in this repository, so it does not need `VITE_API_URL`. Add the SMTP variables from `.env.example` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and `SMTP_FROM_EMAIL`) and optionally `CONTACT_TO` to the Vercel project's environment variables, then redeploy. Keep SMTP credentials private.

### Render or Railway backend

For the remaining Express API and admin features, set the variables from `.env.example`, set `CORS_ORIGIN` to the deployed Vercel origin, and start with `npm run server`. Set `VITE_API_URL` to that backend's public base URL only if those features are needed.

Configure SMTP variables to deliver contact-form emails. Messages are emailed directly and are not saved by this portfolio. MongoDB is optional and only needed for database-backed admin project features.
