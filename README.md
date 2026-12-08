# Raghav Pokar Portfolio

An editorial React portfolio for Raghav Pokar, backed by the existing Express and MongoDB API.

## Design direction

The portfolio follows the supplied black-and-gold reference: a dark editorial canvas, warm metallic highlights, glass-like surfaces, and responsive top navigation. The interactive Three.js digital ID card is the homepage (`/`) and remains available at `/id`; the full portfolio is at `/portfolio`. The card uses the supplied portrait, pointer/touch and keyboard controls, a moving gloss pass, and a reduced-motion/static fallback. Two broad, silky black straps with white Raghav Pokar lettering enter from above, meet the card in a V shape, and flex/twist with motion and card rotation. The reverse displays a QR code that opens the full portfolio on the current site origin. Project, contact, social, resume-status, and admin/API behavior remain part of the existing React/Express application.

Space Grotesk, Inter and IBM Plex Mono load from Google Fonts with system fallbacks. The source-by-source design research, access limitations, selected direction and performance/accessibility decisions are in [DESIGN-RESEARCH-2026.md](./DESIGN-RESEARCH-2026.md).

## Local development

Frontend:

```bash
npm install
npm run dev
```

Open `http://localhost:5173` for the digital ID card.

Open `http://localhost:5173/portfolio` for the full portfolio. `/id` is an alias for the digital ID card.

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

Place the real PDF at `public/Raghav-Pokar-Resume.pdf` only after the original file is available. The interface intentionally shows resume status as pending until the actual file exists.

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

### Vercel frontend

Set `VITE_API_URL` to the deployed API base URL. Deploy with build command `npm run build` and output directory `dist`.

### Render or Railway backend

Set the variables from `.env.example`, set `CORS_ORIGIN` to the deployed Vercel origin, and start with `npm run server`.

Configure SMTP variables to deliver contact-form emails. Messages are emailed directly and are not saved by this portfolio. MongoDB is optional and only needed for database-backed admin project features.
