import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import helmet from 'helmet'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import nodemailer from 'nodemailer'
import { z } from 'zod'

const app = express()
const port = Number(process.env.PORT || 5000)
const mongoUri = process.env.MONGODB_URI
const smtpUser = process.env.SMTP_USERNAME || process.env.SMTP_USER
const smtpPassword = process.env.SMTP_PASSWORD || process.env.SMTP_PASS
const smtpFrom = process.env.SMTP_FROM_EMAIL || process.env.SMTP_FROM || smtpUser
const uploadsDir = path.resolve('server/uploads')
fs.mkdirSync(uploadsDir, { recursive: true })

app.set('trust proxy', 1)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({
  origin: (origin, callback) => {
    const allowed = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((item) => item.trim())
    if (!origin || allowed.includes(origin) || allowed.includes('*')) callback(null, true)
    else callback(new Error('Origin is not allowed'))
  },
  credentials: true,
}))
app.use(express.json({ limit: '1mb' }))
app.use('/uploads', express.static(uploadsDir))

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(5000),
  company: z.string().max(0).optional(),
})

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  technologies: [{ type: String, trim: true }],
  github: String,
  live: String,
  image: String,
  featured: { type: Boolean, default: false },
}, { timestamps: true })
const Project = mongoose.models.Project || mongoose.model('Project', projectSchema)

const certificateSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  organization: { type: String, required: true, trim: true },
  issueDate: Date,
  credentialUrl: String,
  fileUrl: String,
}, { timestamps: true })
const Certificate = mongoose.models.Certificate || mongoose.model('Certificate', certificateSchema)

const settingsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: mongoose.Schema.Types.Mixed,
}, { timestamps: true })
const PortfolioSettings = mongoose.models.PortfolioSettings || mongoose.model('PortfolioSettings', settingsSchema)

function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database is not configured or unavailable.' })
  next()
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ message: 'Authentication required.' })
  try {
    const payload = jwt.verify(auth.slice(7), process.env.JWT_SECRET || '')
    if (payload.role !== 'admin') throw new Error('Invalid role')
    req.admin = payload
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired session.' })
  }
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    cb(allowed.includes(file.mimetype) ? null : new Error('Unsupported file type'), allowed.includes(file.mimetype))
  },
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'unavailable' })
})

app.get('/api/projects', requireDatabase, async (_req, res, next) => {
  try { res.json(await Project.find().sort({ featured: -1, createdAt: -1 })) } catch (error) { next(error) }
})

app.get('/api/settings', requireDatabase, async (_req, res, next) => {
  try {
    const settings = await PortfolioSettings.find()
    res.json(Object.fromEntries(settings.map((item) => [item.key, item.value])))
  } catch (error) { next(error) }
})

app.get('/api/certificates', requireDatabase, async (_req, res, next) => {
  try { res.json(await Certificate.find().sort({ issueDate: -1 })) } catch (error) { next(error) }
})

app.get('/api/socials', requireDatabase, async (_req, res, next) => {
  try {
    const setting = await PortfolioSettings.findOne({ key: 'socialLinks' })
    res.json(setting?.value || [])
  } catch (error) { next(error) }
})

const contactLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-8', legacyHeaders: false })
app.post('/api/contact', contactLimit, async (req, res, next) => {
  try {
    const parsed = contactSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid form data.' })
    if (parsed.data.company) return res.status(400).json({ message: 'Submission rejected.' })
    if (!process.env.SMTP_HOST || !smtpUser || !smtpPassword) {
      return res.status(503).json({ message: 'Email delivery is not configured. Please use the email link instead.' })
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
    await transporter.sendMail({
      from: smtpFrom,
      to: process.env.CONTACT_TO || 'raghavpokar07@gmail.com',
      replyTo: parsed.data.email,
      subject: `Portfolio inquiry: ${parsed.data.subject}`,
      text: `Name: ${parsed.data.name}\nEmail: ${parsed.data.email}\n\n${parsed.data.message}`,
    })
    res.status(201).json({ message: 'Thank you. Your message was emailed successfully.' })
  } catch (error) { next(error) }
})

app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD_HASH || !process.env.JWT_SECRET) {
    return res.status(503).json({ message: 'Admin authentication is not configured.' })
  }
  if (email !== process.env.ADMIN_EMAIL) return res.status(401).json({ message: 'Invalid credentials.' })
  const valid = await bcrypt.compare(password || '', process.env.ADMIN_PASSWORD_HASH)
  if (!valid) return res.status(401).json({ message: 'Invalid credentials.' })
  const token = jwt.sign({ role: 'admin', email }, process.env.JWT_SECRET, { expiresIn: '8h' })
  res.json({ token })
})

app.post('/api/admin/projects', requireDatabase, requireAdmin, async (req, res, next) => {
  try { res.status(201).json(await Project.create(req.body)) } catch (error) { next(error) }
})

app.patch('/api/admin/projects/:id', requireDatabase, requireAdmin, async (req, res, next) => {
  try { const item = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!item) return res.status(404).json({ message: 'Project not found.' }); res.json(item) } catch (error) { next(error) }
})

app.delete('/api/admin/projects/:id', requireDatabase, requireAdmin, async (req, res, next) => {
  try { const item = await Project.findByIdAndDelete(req.params.id); if (!item) return res.status(404).json({ message: 'Project not found.' }); res.status(204).end() } catch (error) { next(error) }
})

app.post('/api/admin/certificates', requireDatabase, requireAdmin, async (req, res, next) => {
  try { res.status(201).json(await Certificate.create(req.body)) } catch (error) { next(error) }
})

app.post('/api/admin/upload', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded.' })
  res.status(201).json({ url: `/uploads/${req.file.filename}`, filename: req.file.filename })
})

app.put('/api/admin/settings/:key', requireDatabase, requireAdmin, async (req, res, next) => {
  try { const item = await PortfolioSettings.findOneAndUpdate({ key: req.params.key }, { value: req.body.value }, { upsert: true, new: true, runValidators: true }); res.json(item) } catch (error) { next(error) }
})

app.use((error, _req, res, _next) => {
  console.error(error)
  const status = error.status || (error.name === 'ValidationError' ? 400 : 500)
  res.status(status).json({ message: status === 500 ? 'An unexpected server error occurred.' : error.message })
})

async function start() {
  if (mongoUri) {
    try { await mongoose.connect(mongoUri); console.log('MongoDB connected') }
    catch (error) { console.error('MongoDB connection failed:', error.message) }
  } else {
    console.warn('MONGODB_URI is not set; database-backed APIs will return 503.')
  }
  app.listen(port, () => console.log(`API listening on http://localhost:${port}`))
}

start()
