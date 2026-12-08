# Raghav Pokar — 2026 Portfolio Design Research

Research and direction recorded on 8 December 2026.

## Research method and access notes

This pass combines the brief's named references, current public design/trend pages, official motion/rendering documentation, and direct inspection of the connected Figma libraries. Website copy and source documentation were fetched; the Active Theory page was also viewed in a browser. This is not a claim that every reference's complete animation code was accessible.

| Source | What was actually accessible | Useful observation |
|---|---|---|
| [Figma: Web design trends 2026](https://www.figma.com/resource-library/web-design-trends/) | Full trend article, including 3D, experimental navigation, vivid color, bold type, motion, maximalism, collage, neo-brutalism and sustainable design | Use expressive type, color and selective depth; pair them with accessible navigation and efficient assets. |
| [Awwwards: Portfolio](https://www.awwwards.com/websites/portfolio/) | Current portfolio gallery and 2026 project cards | Portfolio experiences are varied; don't reproduce one template. |
| [Awwwards: One Shot — A Playable Portfolio](https://www.awwwards.com/sites/one-shot-a-playable-portfolio) | Project write-up and its described cartridge insert/eject, playable beat-'em-up and curved work ring; the project site itself did not load in the browser | A playful mechanic can express personality, but a full game is not a good default for a project-first portfolio. |
| [CSS Design Awards](https://www.cssdesignawards.com/) | 8 December 2026 award listing for Dirty Hands ceramics, with jury description and scores | Tactile visual craft and cinematic presentation can be memorable without requiring a 3D interface everywhere. |
| [Figma Community portfolio file](https://www.figma.com/community/file/1572395765350072413/vibrant-designer-portfolio) | Direct page returned 403. Authenticated Figma MCP exposed Material 3 Design Kit and Simple Design System community libraries; searched navigation, button, color/spacing variables, heading/body styles and a portfolio view. | Generic navigation and button components exist, but no portfolio layout or relevant color/spacing tokens matched this direction. Use local, documented tokens and components instead of forcing an unrelated kit. |
| [Spline](https://spline.design/) and [Spline docs](https://docs.spline.design/) | Public product and docs pages | Spline supports editable scenes, materials, lights, events/states/actions and web publishing. It is useful when a designer-authored scene is supplied; this project can keep its existing procedural R3F scene and avoid a new remote asset dependency. |
| [Active Theory](https://activetheory.net/) | Live browser screenshot: black full-screen canvas, reflective ring and cable-like sculpture, drifting particles, small capsule navigation and “scroll down” cue. Text snapshot was canvas-only. | A single sculptural focal point and restrained navigation can create immersion; this visual is used as a reference for hierarchy, not copied. |
| [Lusion](https://lusion.co/) | Public text page and featured-work descriptions; live page failed to load in the browser | The site describes immersive 3D stories and project work. Its text alone does not establish exact implementation behavior. |
| [Colorlib: animated website examples](https://colorlib.com/wp/animation-websites/) | A 2026 survey page describing a 68-site code/weight/reduced-motion review | Useful comparative notes: Apple scroll-linked product sequences, Lusion/Bruno Simon/WebGL, Active Theory custom WebGL, and reduced-motion fallbacks. Treat its measurements as the survey's, not this site's. |
| [Bruno Simon](https://bruno-simon.com/) | Page returned its game shell and a server-offline notice; no complete live walkthrough | The playable-portfolio pattern is acknowledged but not treated as an inspected implementation. |
| [Locomotive](https://locomotive.ca/en) | 403 | Not inspected. |
| [Instagram Reels](https://www.instagram.com/reels/) | Redirected to an Instagram login page | Reels were inaccessible without login. No claims are made about their contents. |
| [YouTube search](https://www.youtube.com/results?search_query=creative+developer+portfolio+three.js+GSAP+2026) | Returned the JavaScript application shell, not usable result details or a watchable tutorial | No YouTube tutorial was claimed as inspected. |
| [GSAP ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) | Official feature documentation | ScrollTrigger supports scrub, pin, snap and responsive refresh; use one short scrubbed narrative rather than pinning the whole site. |
| [React Three Fiber performance guide](https://r3f.docs.pmnd.rs/advanced/scaling-performance) | Official guide | On-demand frames suit scenes that can rest; reuse geometries/materials and keep draw calls bounded. |
| [Lenis repository](https://github.com/darkroomengineering/lenis) | Official README | Lenis is a lightweight smooth-scroll layer; synchronize it with GSAP and keep native/reduced-motion behavior available. |
| [WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | W3C guidance | Minimum contrast targets: 4.5:1 for normal text and 3:1 for large text. |
| [MDN: reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) | Browser implementation guidance | Replace or remove non-essential movement when the operating-system preference requests reduced motion. |

### Gemini and Figma availability

- Gemini CLI was not found on PATH, no Gemini/Google API-key environment variable was configured, and no Gemini text/chat tool was connected. No Gemini design review or three-direction proposal is claimed.
- Figma MCP was connected and its two available community libraries were inspected. The Starter plan then hit its MCP tool-call limit before any screens or tokens could be written. The created Figma file remains blank; no Figma prototype is claimed.
- Weave model discovery also reported that the Figma account is not linked to Weave. No model was run and no paid AI credits were spent.
- Figma's image-generation tool can consume account credits, but image generation is not a Gemini design critique; it was not used as a substitute for one.

## Existing product map and integration constraints

| Area | Current implementation | Redesign constraint |
|---|---|---|
| Frontend | One React 19/Vite/TypeScript page in `src/App.tsx`; the redesign uses `src/SignalField.css` and `src/index.css`. | Keep the real application, redesign its visual hierarchy and avoid adding a framework or mock-only content. |
| Visual identity | The latest request supplied a black-and-gold futuristic workspace reference; a lazy-loaded Three.js RP identity card closes the dark editorial site and has a standalone `/id` view. | Carry the screenshot's glossy gold-on-black visual language into the real responsive portfolio. Use the supplied portrait rather than inventing one; keep the card keyboard/touch accessible and provide a reduced-motion fallback. |
| Motion | GSAP/ScrollTrigger, Motion and Lenis already exist. | Keep motion short and optional; preserve semantic text, normal page flow and reduced-motion behavior. |
| Projects | Six curated entries (five requested projects plus an experiment) have verified descriptions/known links, tab selection, live/source links and a detail modal. | Keep project data and outbound URLs; don't fabricate screenshots, metrics or repository details. |
| Contact/social | Email, phone, WhatsApp and four social links are wired; contact submits to `POST /api/contact`. | Preserve all destinations and explicit sending/error/success states; don't show success if backend storage fails. |
| Resume | The actual PDF is not present; UI correctly reports pending. | Keep it visibly pending; do not generate or link a fake/local resume. |
| Backend | `server/index.js`: Express health, projects/settings/certificates/social reads, socials, contact validation + rate limiting + optional SMTP, admin login/messages, project CRUD, certificate create, upload and settings update. | Preserve APIs and truthful unavailable/error states. |
| MongoDB/admin | Collections/models currently include ContactMessage, Project, Certificate and PortfolioSettings. Admin auth uses environment variables/JWT; MongoDB reports unavailable when `MONGODB_URI` is unset. No AdminUsers or Analytics model is present. | Do not claim database/admin operations are live without configuration; redesign must not leak credentials or invent data. |

## Direction exploration

Scores use a 1–5 scale, higher is better. These are comparative creative judgments, not user research findings.

| Direction | Originality | Hierarchy | Color | Type | UX | Responsive | Access | Feasibility | Brand |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A — Premium editorial / minimalist | 3 | 5 | 4 | 4 | 5 | 5 | 5 | 5 | 4 |
| B — Experimental futurist / immersive | 5 | 4 | 5 | 5 | 4 | 4 | 4 | 4 | 5 |
| C — Artistic maximalist / creative developer | 5 | 3 | 4 | 4 | 3 | 3 | 3 | 3 | 4 |

The user later supplied a black-and-gold cyber workspace screenshot and asked for that visual theme in the portfolio. **Current selection: glossy cyber editorial.** It uses near-black surfaces, metallic gold highlights, glass-like panels, oversized display typography and a compact sidebar. A genuine Three.js RP identity card closes the main page and is also available as a standalone `/id` view. It uses the supplied portrait, supports pointer/touch tilt and keyboard controls, and has a QR-coded reverse that opens the main portfolio. In the standalone view, two broad, silky black straps with white lettering enter from above in a V shape and flex and twist with the card. The scene is lazy-loaded and has reduced-motion and WebGL fallbacks. Space Grotesk carries display type, Inter body copy, and IBM Plex Mono labels; all have system fallbacks.

## Selected technique plan

| Technique and inspiration | Visual behavior | Implementation and library | Performance implications | Portfolio placement |
|---|---|---|---|---|
| Glossy identity card and editorial typography, guided by the supplied black-and-gold reference | Oversized editorial typography leads the hero; a reflective RP card with black V-shaped, top-entry silk straps and white lettering closes the page and has a dedicated `/id` view | Lazy-loaded Three.js geometry, flexible animated ribbon meshes with printed name, canvas-generated front/reverse textures, QR-code generation, pointer/keyboard input and a reduced-motion/static fallback | Three.js is deferred to its own chunk; capped pixel ratio, modest frame rate and static/reduced-motion fallback | Final identity section and standalone ID page |
| Scroll reveal, informed by ScrollTrigger and reduced-motion guidance | Small fade/vertical reveals punctuate the otherwise normal document flow | Existing Motion, GSAP ScrollTrigger and Lenis | No pinned panels; transforms only; smooth scrolling and reveals respect reduced motion | Section entries |
| Active project selector, informed by Awwwards' experimental-navigation examples | Selecting a project changes its description and case-study actions | React state + Motion; arrow-key tab navigation and semantic project links | One active panel, no background loops or per-project 3D scenes | Selected work |
| Direct card interaction and tactile hover | The card responds to hover, drag, touch and arrow keys; click/Enter flips it, and the QR on its reverse opens the portfolio | Three.js pointer/keyboard handlers, generated QR texture and CSS focus styles | No separate cursor loop; animation is capped and stops for reduced motion | Final identity section and standalone ID page |
| Tokenized color and type system | Near-black surfaces, metallic gold calls to action, warm secondary text and glass-like panels maintain the supplied theme | CSS custom properties documented in the stylesheet and this file | Lightweight gradients; WebGL is limited to one lazy-loaded card scene | Entire site |

## Palette and type checks

| Role | Token | Contrast intent |
|---|---|---|
| Near-black | `#090806` | Main surface |
| Warm ivory (`--ink` / `--paper`) | `#F3EAD7` | Primary text |
| Metallic gold | `#D7A24F` | Navigation, selected states and emphasis |
| Light gold | `#F3C36A` | Primary actions and luminous highlights |
| Bronze | `#A76E2C` | Restrained depth and material shading |
| Warm slate | `#A79B85` | Secondary labels; verify against each surface |

Use the W3C ratios above as the pass threshold, not hue alone. Gold and warm ivory carry the important labels and controls; low-opacity secondary text is decorative and should not be used for essential instructions. The browser audit remains part of final verification.

## Design and build quality gates

1. Keep the primary heading, controls, project links and contact copy as HTML text and buttons.
2. Provide keyboard-operable project switching, dialog dismissal and section navigation.
3. Keep all existing verified URLs, and show resume/certification empty states rather than fabricated records.
4. Keep mobile navigation and the 3D card usable; provide a static fallback and check for horizontal overflow.
5. Test `npm run build`, `npm run lint`, API health, core button/link behavior, desktop/mobile layout and reduced-motion mode.
