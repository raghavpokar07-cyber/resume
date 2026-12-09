import express from 'express'
import rateLimit from 'express-rate-limit'
import nodemailer from 'nodemailer'
import { z } from 'zod'

const app = express()
app.set('trust proxy', 1)
app.use(express.json({ limit: '1mb' }))

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(5000),
  company: z.string().max(0).optional(),
})

const contactLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
})

app.use((req, res, next) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ message: 'Method not allowed.' })
  }
  return contactLimit(req, res, next)
})

app.use(async (req, res) => {
  const parsed = contactSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid form data.' })
  }
  if (parsed.data.company) return res.status(400).json({ message: 'Submission rejected.' })

  const smtpUser = process.env.SMTP_USERNAME || process.env.SMTP_USER
  const smtpPassword = process.env.SMTP_PASSWORD || process.env.SMTP_PASS
  const smtpFrom = process.env.SMTP_FROM_EMAIL || process.env.SMTP_FROM || smtpUser
  const missingSettings = []
  if (!process.env.SMTP_HOST) missingSettings.push('SMTP_HOST')
  if (!smtpUser) missingSettings.push('SMTP_USERNAME')
  if (!smtpPassword) missingSettings.push('SMTP_PASSWORD')
  if (missingSettings.length) {
    console.error(`Email delivery is not configured. Missing environment variables: ${missingSettings.join(', ')}`)
    return res.status(503).json({
      message: `Email delivery is not configured. Missing Vercel variables: ${missingSettings.join(', ')}. Add them to Production and redeploy.`,
    })
  }

  const smtpPort = Number(process.env.SMTP_PORT || 587)
  const secure = process.env.SMTP_SECURE === 'true' || smtpPort === 465
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: smtpPort,
    secure,
    requireTLS: !secure && process.env.SMTP_USE_TLS === 'true',
    auth: { user: smtpUser, pass: smtpPassword },
  })

  try {
    await transporter.sendMail({
      from: smtpFrom,
      to: process.env.CONTACT_TO || 'raghavpokar07@gmail.com',
      replyTo: parsed.data.email,
      subject: `Portfolio inquiry: ${parsed.data.subject}`,
      text: `Name: ${parsed.data.name}\nEmail: ${parsed.data.email}\n\n${parsed.data.message}`,
    })
    return res.status(201).json({ message: 'Thank you. Your message was emailed successfully.' })
  } catch (error) {
    console.error('Contact email delivery failed:', error)
    return res.status(502).json({ message: 'Unable to send your message right now. Please use the email link instead.' })
  }
})

export default app
