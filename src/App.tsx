import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, ReactNode } from 'react'
import Lenis from 'lenis'
import { motion, AnimatePresence, MotionConfig } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown, ArrowUpRight, Code2,
  Mail, Phone, MapPin, Menu, X, ExternalLink, Download,
  Copy, Check, Shield, BrainCircuit, Send
} from 'lucide-react'
import './SignalField.css'

gsap.registerPlugin(ScrollTrigger)

const GlossyCardScene = lazy(() => import('./GlossyCardScene'))

type Project = {
  name: string
  description: string
  technologies: string[]
  github?: string
  live?: string
  accent: string
  index: string
  image?: string
  imageAlt?: string
}

const skillGroups = [
  { title: 'Languages', items: ['HTML', 'CSS', 'JavaScript', 'Python', 'C++'] },
  { title: 'Frontend', items: ['React', 'HTML', 'CSS', 'JavaScript'] },
  { title: 'Backend', items: ['Node.js', 'Express', 'FastAPI', 'REST APIs'] },
  { title: 'Data', items: ['MongoDB', 'SQL'] },
  { title: 'Cybersecurity / learning', items: ['Linux', 'Kali Linux', 'Burp Suite', 'OWASP Juice Shop', 'Web Application Security'] },
  { title: 'AI / learning', items: ['LLMs', 'RAG', 'AI integrations', 'Automation'] },
  { title: 'Tools', items: ['Git', 'GitHub', 'Docker', 'VS Code'] },
]

const projects: Project[] = [
  { name: 'HackConnect', index: '01', accent: '#8279ff', description: 'An AI-powered hackathon networking platform that helps students discover hackathons, find teammates, build teams, communicate and collaborate.', technologies: ['AI', 'TypeScript', 'Web App'], github: 'https://github.com/raghavpokar07-cyber/HackConnect', live: 'https://hack-connect-indol.vercel.app/', image: '/images/hackconnect-preview.png', imageAlt: 'HackConnect promotional cover showing hackathon discovery and team collaboration.' },
  { name: 'AI Teacher', index: '02', accent: '#49d9ce', description: 'An AI-powered personalized learning platform designed to generate lessons and provide an adaptive learning experience.', technologies: ['AI', 'HTML', 'Learning'], github: 'https://github.com/raghavpokar07-cyber/ai-tTeacher', image: '/images/ai-teacher-preview.png', imageAlt: 'AI Teacher promotional artwork featuring an AI-powered learning assistant.' },
  { name: 'JobGuard+', index: '03', accent: '#ff6f91', description: 'An AI-powered job scam detection platform that helps identify suspicious recruitment websites and potentially fraudulent job opportunities.', technologies: ['AI', 'Security', 'Web App'], live: 'https://job-guardai-musa.vercel.app/', image: '/images/jobguard-preview.png', imageAlt: 'JobGuard+ promotional cover for job search, application tracking and career growth.' },
  { name: 'Kisaan Vaani', index: '04', accent: '#f2c56f', description: 'A voice-first AI-powered agricultural assistant designed to make agricultural information more accessible to Indian farmers.', technologies: ['AI', 'Voice', 'Agriculture'], github: 'https://github.com/raghavpokar07-cyber/kisaan-vaani', live: 'https://kisaan-vaani-raghavpokar07.vercel.app/', image: '/images/kisaan-vaani-preview.png', imageAlt: 'Kisaan Vaani promotional cover showing a farmer using a voice-first agricultural assistant.' },
  { name: 'Kisaan Bazaar', index: '05', accent: '#7aa8ff', description: 'An agricultural marketplace project connecting an agricultural commerce experience with a digital interface.', technologies: ['Web App', 'Marketplace'], live: 'https://kisaan-bazaar-raghavpokar07.vercel.app/', image: '/images/kisaan-bazaar-preview.png', imageAlt: 'Kisaan Bazaar promotional cover showing farmers selling crops through an online marketplace.' },
  { name: 'NPC / Experiments', index: '06', accent: '#b58cff', description: 'A public web-development experiment exploring interface and front-end implementation.', technologies: ['HTML', 'Web Experiments'], github: 'https://github.com/raghavpokar07-cyber/NPC', image: '/images/npc-preview.png', imageAlt: 'NPC project logo in orange on a white background.' },
]

type SocialLabel = 'LinkedIn' | 'GitHub' | 'Instagram' | 'YouTube'

const socialLinks: { label: SocialLabel; href: string }[] = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/raghav-pokar-56a9302b7/' },
  { label: 'GitHub', href: 'https://github.com/raghavpokar07-cyber' },
  { label: 'Instagram', href: 'https://www.instagram.com/raghav_pokar.07/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@hackerTech07' },
]

function SocialIcon({ label, size = 18 }: { label: SocialLabel; size?: number }) {
  const attributes = { 'aria-hidden': true, width: size, height: size, viewBox: '0 0 24 24', fill: 'currentColor' }
  if (label === 'Instagram') {
    return <svg {...attributes}><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.5" cy="6.5" r="1" /></svg>
  }
  if (label === 'LinkedIn') {
    return <svg {...attributes}><rect x="2.5" y="2.5" width="19" height="19" rx="3" /><circle cx="7.5" cy="8" r="1.2" fill="#0b0a08" /><path d="M6.5 10.2h2v7h-2zm4 0h1.9v1c.4-.7 1.1-1.2 2.2-1.2 2 0 2.8 1.2 2.8 3.1v4.1h-2v-3.6c0-1.1-.2-1.7-1.2-1.7s-1.6.7-1.6 1.7v3.6h-2.1z" fill="#0b0a08" /></svg>
  }
  if (label === 'YouTube') {
    return <svg {...attributes}><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" fill="#0b0a08" /></svg>
  }
  return <svg {...attributes}><path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-2.08c-3.12.68-3.78-1.33-3.78-1.33-.5-1.3-1.24-1.65-1.24-1.65-1.01-.7.07-.69.07-.69 1.12.08 1.71 1.15 1.71 1.15 1 1.72 2.61 1.22 3.25.94.1-.73.39-1.22.71-1.5-2.49-.28-5.1-1.25-5.1-5.56 0-1.23.44-2.22 1.15-3-.12-.28-.49-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.6 1.54.23 2.68.11 2.96.72.78 1.15 1.77 1.15 3 0 4.33-2.62 5.28-5.12 5.56.4.34.75 1.03.75 2.08v3.08c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8z" /></svg>
}

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.16 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

function AdminPanel() {
  const [token, setToken] = useState(localStorage.getItem('rp_admin_token') || '')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState('')
  const [projects, setProjects] = useState<any[]>([])
  const api = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  useEffect(() => {
    if (!token) return
    fetch(`${api}/api/projects`).then(async (r) => ({ ok: r.ok, data: await r.json() })).then((projectsResult) => {
      if (projectsResult.ok) setProjects(Array.from(projectsResult.data))
      if (!projectsResult.ok) setStatus(projectsResult.data?.message || 'Unable to load admin data.')
    }).catch(() => setStatus('Unable to load admin data.'))
  }, [token, api])

  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus('')
    try {
      const response = await fetch(`${api}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()
      if (!response.ok) return setStatus(data.message || 'Login failed.')
      localStorage.setItem('rp_admin_token', data.token)
      setToken(data.token)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Unable to reach the admin service.')
    }
  }

  const logout = () => {
    localStorage.removeItem('rp_admin_token')
    setToken('')
  }

  if (!token) return (
    <main className="admin-login">
      <form onSubmit={login}>
        <button className="brand" type="button" onClick={() => { window.location.href = '/portfolio' }}><span>RP</span></button>
        <p className="section-index">ADMIN ACCESS</p>
        <h1>Secure dashboard</h1>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <button className="primary-button" type="submit">Sign in</button>
        {status && <p className="admin-status">{status}</p>}
      </form>
    </main>
  )

  return (
    <main className="admin-dashboard">
      <header><button className="brand" type="button" onClick={() => { window.location.href = '/portfolio' }}><span>RP</span></button><h1>Portfolio Admin</h1><button className="ghost-button" type="button" onClick={logout}>Log out</button></header>
      {status && <p className="admin-status">{status}</p>}
      <div className="admin-grid">
        <section><h2>Projects <span>{projects.length}</span></h2>{projects.length ? projects.map((item) => <article key={item._id}><strong>{item.name}</strong><p>{item.description}</p></article>) : <p className="admin-empty">No database projects loaded.</p>}</section>
      </div>
    </main>
  )
}

function DigitalIdPage() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Raghav Pokar | Digital ID'
    return () => { document.title = previousTitle }
  }, [])

  return (
    <main className="digital-id-page">
      <Suspense fallback={null}><GlossyCardScene /></Suspense>
      <p>DRAG TO ROTATE &amp; TWIST / CLICK TO FLIP / SCAN QR TO OPEN PORTFOLIO</p>
    </main>
  )
}

function App() {
  const isIdPage = window.location.pathname === '/' || window.location.pathname === '/id'
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [activeProjectIndex, setActiveProjectIndex] = useState(0)
  const [copied, setCopied] = useState('')
  const [copyStatus, setCopyStatus] = useState('')
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [submitMessage, setSubmitMessage] = useState('')
  const modalCloseRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (window.location.pathname === '/admin' || isIdPage) return
    const observer = new IntersectionObserver((entries) => {
      const current = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (current) setActiveSection(current.target.id)
    }, { rootMargin: '-20% 0px -60% 0px', threshold: 0.1 })
    const sections = ['home', 'about', 'skills', 'work', 'journey', 'contact']
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [isIdPage])

  useEffect(() => {
    if (window.location.pathname === '/admin' || isIdPage) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = reducedMotion ? null : new Lenis({ duration: 1.1, smoothWheel: true })
    let raf = 0
    if (lenis) {
      const loop = (time: number) => { lenis.raf(time); raf = requestAnimationFrame(loop) }
      raf = requestAnimationFrame(loop)
    }
    const context = gsap.context(() => {
      if (reducedMotion) return
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((element) => {
        gsap.fromTo(element,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 82%', once: true },
          },
        )
      })
      gsap.utils.toArray<HTMLElement>('.section-title').forEach((element) => {
        gsap.from(element, {
          yPercent: 35,
          opacity: 0,
          duration: 1.1,
          ease: 'power4.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        })
      })
    })
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); context.revert(); ScrollTrigger.getAll().forEach((trigger) => trigger.kill()) }
  }, [isIdPage])

  const copy = async (value: string, label: string) => {
    setCopyStatus('')
    try {
      await navigator.clipboard.writeText(value)
      setCopied(label)
      setCopyStatus(`${label === 'email' ? 'Email address' : 'Phone number'} copied.`)
      setTimeout(() => { setCopied(''); setCopyStatus('') }, 1600)
    } catch {
      setCopyStatus('Clipboard access is unavailable. You can copy the contact details manually.')
    }
  }

  const submitContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formElement = event.currentTarget
    setSubmitStatus('sending')
    setSubmitMessage('')
    const form = new FormData(formElement)
    try {
      const apiUrl = import.meta.env.DEV
        ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/contact`
        : '/api/contact'
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(form)),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to send your message.')
      setSubmitStatus('success')
      setSubmitMessage(data.message)
      formElement.reset()
    } catch (error) {
      setSubmitStatus('error')
      setSubmitMessage(error instanceof Error ? error.message : 'Unable to send your message.')
    }
  }

  const scrollTo = (id: string) => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
    setMenuOpen(false)
  }

  useEffect(() => {
    if (!selectedProject) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    modalCloseRef.current?.focus()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null)
        return
      }
      if (event.key !== 'Tab') return
      const dialog = document.querySelector('.project-modal')
      if (!dialog) return
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      previousFocus?.focus()
    }
  }, [selectedProject])

  if (isIdPage) return <DigitalIdPage />
  if (window.location.pathname === '/admin') return <AdminPanel />

  return (
    <MotionConfig reducedMotion="user">
    <div className="site-shell">
      <div className="noise" />
      <header className="nav-wrap">
        <button className="brand" onClick={() => scrollTo('home')} aria-label="Go to top">
          PORTFOLIO
        </button>
        <nav id="primary-navigation" className={menuOpen ? 'nav open' : 'nav'} aria-label="Primary navigation">
          {[['Home', 'home'], ['About', 'about'], ['Stack', 'skills'], ['Projects', 'work'], ['Journey', 'journey'], ['Contact', 'contact']].map(([label, target]) => (
            <button className={activeSection === target ? 'nav-active' : undefined} key={target} onClick={() => { scrollTo(target); setMenuOpen(false) }}>
              {label}
            </button>
          ))}
        </nav>
        <button className="nav-cta" onClick={() => scrollTo('contact')}>Let's talk <ArrowUpRight size={16} /></button>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="primary-navigation">{menuOpen ? <X /> : <Menu />}</button>
      </header>

      <main>
        <section id="home" className="hero-section">
          <div className="hero-copy">
            <motion.div className="availability" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}><span /> BUILD • CODE • INNOVATE</motion.div>
            <motion.p className="eyebrow" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>DEVELOPER / SECURITY / AI</motion.p>
            <h1 className="hero-name" aria-label="Raghav Pokar">
              <span className="hero-name-word hero-name-first" aria-hidden="true">
                {'RAGHAV'.split('').map((letter, i) => <motion.span key={i} initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.12 + i * 0.055, duration: 0.75 }}>{letter}</motion.span>)}
              </span>
              <span className="hero-name-word hero-name-last" aria-hidden="true">
                {'POKAR'.split('').map((letter, i) => <motion.span key={i} initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 + i * 0.055, duration: 0.75 }}>{letter}</motion.span>)}
              </span>
            </h1>
            <motion.div className="hero-bottom" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }}>
              <p>Developer | Cybersecurity Enthusiast | Tech Innovator</p>
              <h2>Building the future with code,<br />creativity and cybersecurity.</h2>
            </motion.div>
          </div>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => scrollTo('work')}>Explore My Work <ArrowDown size={17} /></button>
            <a className="ghost-button" href="/Raghav-Pokar-Resume.pdf" download="Raghav-Pokar-Resume.pdf">Download Resume <Download size={16} /></a>
          </div>
          <div className="hero-socials">
            {socialLinks.map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}><SocialIcon label={label} size={20} /></a>
            ))}
          </div>
        </section>

        <section id="about" className="section about-section">
          <Reveal><p className="section-index gsap-reveal">01 / ABOUT ME</p></Reveal>
          <div className="about-layout">
            <Reveal className="about-statement">
              <h2>Turning curiosity into <span>secure, intelligent products.</span></h2>
            </Reveal>
            <Reveal className="about-copy">
              <h3>Curious by nature. Builder by practice.</h3>
              <p>I'm Raghav Pokar, a developer and cybersecurity enthusiast passionate about building technology that solves real-world problems.</p>
              <p>I enjoy exploring the intersection of full-stack development, artificial intelligence, automation and cybersecurity. I believe in learning by building and turning innovative ideas into practical products.</p>
              <p>My journey revolves around continuous learning, problem-solving, experimenting with emerging technologies and creating meaningful digital experiences.</p>
              <p>I'm particularly interested in ethical hacking, application security, AI engineering, backend development and modern web technologies. My goal is to become a versatile technology professional who can build intelligent, secure and impactful digital solutions.</p>
            </Reveal>
          </div>
          <Reveal className="focus-grid">
            <article><Code2 /><span>01</span><h3>Full-Stack Development</h3><p>Building complete web experiences across frontend and backend.</p></article>
            <article><Shield /><span>02</span><h3>Cybersecurity</h3><p>Interested in ethical hacking and application security.</p></article>
            <article><BrainCircuit /><span>03</span><h3>AI Engineering</h3><p>Exploring LLMs, RAG, automation and AI integrations.</p></article>
          </Reveal>
        </section>

        <section id="skills" className="section skills-section">
          <Reveal>
            <p className="section-index gsap-reveal">02 / TECH STACK</p>
            <h2 className="section-title">Tools for <span>building.</span></h2>
          </Reveal>
          <p className="skills-note">Areas of use and learning, not proficiency ratings.</p>
          <div className="skills-grid">
            {skillGroups.map(({ title, items }, index) => (
              <Reveal className="skill-card" key={title}>
                <div className="skill-card-head"><span>0{index + 1}</span><h3>{title}</h3></div>
                <div className="tag-cloud">{items.map((item) => <span key={item}>{item}</span>)}</div>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="work" className="section work-section">
          <Reveal><p className="section-index gsap-reveal">03 / SELECTED WORK</p><h2 className="section-title">Projects with <span>purpose.</span></h2></Reveal>
          <div className="project-showcase">
            <div className="project-list" role="tablist" aria-label="Featured projects">
              {projects.map((project, index) => (
                <button
                  className={index === activeProjectIndex ? 'project-row active' : 'project-row'}
                  key={project.name}
                  type="button"
                  role="tab"
                  aria-selected={index === activeProjectIndex}
                  id={`project-tab-${index}`}
                  aria-controls="project-panel"
                  tabIndex={index === activeProjectIndex ? 0 : -1}
                  onKeyDown={(event) => {
                    if (event.key !== 'ArrowDown' && event.key !== 'ArrowRight' && event.key !== 'ArrowUp' && event.key !== 'ArrowLeft') return
                    event.preventDefault()
                    const direction = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1
                    const nextIndex = (index + direction + projects.length) % projects.length
                    setActiveProjectIndex(nextIndex)
                    document.getElementById(`project-tab-${nextIndex}`)?.focus()
                  }}
                  onClick={() => setActiveProjectIndex(index)}
                >
                  <span className="project-row-index">{project.index}</span>
                  <span className="project-row-copy"><strong>{project.name}</strong><small>{project.technologies.slice(0, 3).join(' · ')}</small></span>
                  <ArrowUpRight size={17} />
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.article
                className="featured-project"
                id="project-panel"
                role="tabpanel"
                aria-labelledby={`project-tab-${activeProjectIndex}`}
                tabIndex={0}
                key={projects[activeProjectIndex].name}
                style={{ '--accent': projects[activeProjectIndex].accent } as CSSProperties}
                initial={{ opacity: 0, y: 22, clipPath: 'inset(10% 0 0 0)' }}
                animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0)' }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="featured-topline"><span>FEATURED ENGINEERING</span><span>{projects[activeProjectIndex].index} / 0{projects.length}</span></div>
                <div className={projects[activeProjectIndex].image ? 'featured-art featured-art-image' : 'featured-art'} aria-hidden={!projects[activeProjectIndex].image}>
                  {projects[activeProjectIndex].image
                    ? <img className="featured-project-image" src={projects[activeProjectIndex].image} alt={projects[activeProjectIndex].imageAlt || ''} />
                    : <><div className="project-art"><i /><i /><i /></div><span className="featured-code">BUILD<br />WHAT<br /><b>MATTERS.</b></span></>}
                </div>
                <div className="featured-meta">
                  <div><p>{projects[activeProjectIndex].technologies.join(' / ')}</p><h3>{projects[activeProjectIndex].name}</h3></div>
                  <p className="featured-description">{projects[activeProjectIndex].description}</p>
                </div>
                <div className="featured-actions">
                  {projects[activeProjectIndex].live && <a className="featured-link" href={projects[activeProjectIndex].live} target="_blank" rel="noreferrer">Live project <ExternalLink size={15} /></a>}
                  {projects[activeProjectIndex].github && <a className="featured-link" href={projects[activeProjectIndex].github} target="_blank" rel="noreferrer">Source code <Code2 size={15} /></a>}
                  <button className="featured-link detail-link" type="button" onClick={() => setSelectedProject(projects[activeProjectIndex])}>Project notes <ArrowUpRight size={15} /></button>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </section>

        <section id="journey" className="section journey-section">
          <Reveal><p className="section-index">04 / JOURNEY</p><h2 className="section-title">Learning by <span>building.</span></h2></Reveal>
          <div className="timeline">
            <Reveal className="timeline-row"><span>EDUCATION</span><div><strong>BCA Student</strong><p>Undergraduate education in computer applications.</p></div></Reveal>
            <Reveal className="timeline-row"><span>DEVELOPMENT</span><div><strong>Full-Stack Projects</strong><p>Building web applications, APIs and AI-powered experiences.</p></div></Reveal>
            <Reveal className="timeline-row"><span>SECURITY</span><div><strong>Cybersecurity Learning</strong><p>Exploring ethical hacking, Linux and web application security.</p></div></Reveal>
          </div>
          <div className="evidence-grid" aria-label="Experience, certifications and achievements">
            <article><span>EXPERIENCE</span><strong>No roles listed</strong><p>No verified employment details were provided.</p></article>
            <article><span>CERTIFICATIONS</span><strong>Not listed</strong><p>Certifications can be added when verified details are available.</p></article>
            <article><span>ACHIEVEMENTS</span><strong>Not listed</strong><p>No awards or achievements are claimed here.</p></article>
          </div>
        </section>

        <section id="resume" className="section resume-section">
          <Reveal>
            <p className="section-index">05 / RESUME</p>
            <div className="resume-banner"><div><h2>Want the complete<br /><span>picture?</span></h2><p>Download my resume for a closer look at my experience and skills. <strong>Raghav-Pokar-Resume.pdf</strong></p></div><a className="primary-button" href="/Raghav-Pokar-Resume.pdf" download="Raghav-Pokar-Resume.pdf">Download Resume <Download size={17} /></a></div>
          </Reveal>
        </section>

        <section id="contact" className="section contact-section">
          <Reveal><p className="section-index">06 / CONTACT</p><h2 className="section-title">Let's build something <span>meaningful.</span></h2></Reveal>
          <div className="contact-layout">
            <Reveal className="contact-details">
              <div className="contact-item"><Mail /><a href="mailto:raghavpokar07@gmail.com"><span>Email</span><strong>raghavpokar07@gmail.com</strong></a><button type="button" onClick={() => copy('raghavpokar07@gmail.com', 'email')} aria-label="Copy email">{copied === 'email' ? <Check /> : <Copy />}</button></div>
              <div className="contact-item"><Phone /><a href="tel:+919226638291"><span>Phone</span><strong>+91 9226638291</strong></a><button type="button" onClick={() => copy('+919226638291', 'phone')} aria-label="Copy phone">{copied === 'phone' ? <Check /> : <Copy />}</button></div>
              <div className="contact-location"><MapPin /><div><span>Location</span><strong>Thane, Maharashtra, India</strong></div></div>
              <a className="whatsapp-link" href="https://wa.me/919226638291" target="_blank" rel="noreferrer">Chat on WhatsApp <ArrowUpRight /></a>
              <p className="copy-status" role="status">{copyStatus}</p>
            </Reveal>
            <Reveal>
              <form className="contact-form" onSubmit={submitContact}>
                <div className="form-row"><label>Full name<input name="name" required minLength={2} placeholder="Your name" /></label><label>Email<input name="email" type="email" required placeholder="you@example.com" /></label></div>
                <label>Subject<input name="subject" required minLength={3} placeholder="What's this about?" /></label>
                <label>Message<textarea name="message" required minLength={10} maxLength={5000} placeholder="Tell me about your project..." /></label>
                <button className="primary-button" type="submit" disabled={submitStatus === 'sending'}>{submitStatus === 'sending' ? 'Sending...' : 'Send Message'} <Send size={16} /></button>
                {submitMessage && <p className={`form-status ${submitStatus}`} role="status">{submitMessage}</p>}
              </form>
            </Reveal>
          </div>
        </section>

      </main>

      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-column footer-brand-column">
            <button className="brand" onClick={() => scrollTo('home')} aria-label="Go to top">PORTFOLIO</button>
            <p className="footer-kicker">DEVELOPER / SECURITY / AI</p>
            <p className="footer-description">Building thoughtful digital experiences with code, AI and a security-first mindset.</p>
          </div>
          <div className="footer-column">
            <h3>EXPLORE</h3>
            <a href="#about">About</a><a href="#skills">Tech stack</a><a href="#work">Projects</a><a href="#journey">Journey</a><a href="#contact">Contact</a>
          </div>
          <div className="footer-column">
            <h3>FIND ME</h3>
            {socialLinks.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noreferrer"><SocialIcon label={label} size={15} />{label} <ArrowUpRight size={13} /></a>)}
          </div>
          <div className="footer-column">
            <h3>SAY HELLO</h3>
            <a href="mailto:raghavpokar07@gmail.com">raghavpokar07@gmail.com</a>
            <a href="tel:+919226638291">+91 9226638291</a>
            <span>Thane, Maharashtra, India</span>
          </div>
        </div>
        <div className="footer-display" aria-label="Raghav Pokar"><span>RAGHAV</span><em>POKAR.</em></div>
        <div className="footer-bottom"><p>© 2026 Raghav Pokar</p><p>THANE, MAHARASHTRA, INDIA</p><a href="#home">BACK TO TOP ↑</a></div>
      </footer>

      <AnimatePresence>
        {selectedProject && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedProject(null)}>
            <motion.div className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" initial={{ y: 40, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40, scale: 0.96 }} onClick={(event) => event.stopPropagation()}>
              <button ref={modalCloseRef} className="modal-close" onClick={() => setSelectedProject(null)} aria-label="Close project"><X /></button>
              <p className="section-index">PROJECT / {selectedProject.index}</p><h2 id="project-dialog-title">{selectedProject.name}</h2><p>{selectedProject.description}</p>
              <div className="modal-tags">{selectedProject.technologies.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <div className="modal-actions">{selectedProject.live && <a className="primary-button" href={selectedProject.live} target="_blank" rel="noreferrer">Live Demo <ExternalLink size={16} /></a>} {selectedProject.github && <a className="ghost-button" href={selectedProject.github} target="_blank" rel="noreferrer">View Code <Code2 size={16} /></a>}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  )
}

export default App
