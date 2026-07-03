# AI Media Cleanup Studio

### TL;DR

AI Media Cleanup Studio is a web-based SaaS platform enabling authorized content owners to upload images and videos, automatically detect, and remove watermarks, logos, timestamps, branding overlays, and other unwanted visual elements, while strictly preserving the original content’s quality, attributes, and metadata. The platform leverages state-of-the-art AI/ML models, offers lossless processing, and ensures enterprise-grade security and compliance.

---

## Goals

### Business Goals

* Launch a highly differentiated AI-powered media cleaning SaaS tool targeting digital creators and publishers.
* Achieve 1,000+ paying users within the first six months post-launch.
* Maintain a churn rate below 5% over first year.
* Ensure ≥99.9% uptime and real-time job processing SLAs.
* Complete successful security and accessibility audits pre-launch.

### User Goals

* Remove all unwanted marks from owned images and videos cleanly and simply.
* Maintain original resolution, quality, and metadata on all processed files.
* Track, manage, and download processed assets quickly.
* Use a trustworthy platform with proven security and compliance features.

### Non-Goals

* Any application to copyright-infringing or non-user-owned media.
* Support for rare/legacy/non-listed formats.
* Offline desktop processing clients (cloud-only for v1).

---

## User Stories

**Personas:**

* Digital Creator
* Media Publisher
* Admin
* Guest/Prospective User

**Digital Creator:**

* As a creator, I want to batch upload images/videos, so that I can clean multiple assets in one session.
* As a creator, I want to see before/after comparisons, so that I have confidence in the clean-up results.
* As a creator, I want to retrieve lossless, metadata-preserved media, so my assets remain archive-quality.
* As a creator, I want to track processing status in real-time, so I know when my jobs complete.
* As a creator, I want secure download links, so that my data is protected from unauthorized access.

**Media Publisher:**

* As a publisher, I want audit logs of all activity, so I meet compliance/audit requirements.
* As a publisher, I want to assign authorized users and track jobs, so I control access and accountability.

**Admin:**

* As an admin, I want full visibility into all processing activity, so I can support, troubleshoot, and optimize the system.
* As an admin, I want to manage AI providers, so I can swap/upgrade underlying AI engines easily.
* As an admin, I want mal/spam detection hooks, so platform abuse can be detected and blocked.

**Guest User:**

* As a guest, I want to view feature information and pricing, so I can evaluate before signing up.

---

## Functional Requirements

* **Image Cleanup Module** (Priority: High) -- Support for JPG, JPEG, PNG, WEBP, TIFF, BMP, HEIC, AVIF (max 100MB/image, up to 5 uploads). -- Automatic/manual detection and selection of various watermarks, overlays, artifacts. -- Batch processing, before/after preview, and lossless output with original metadata preserved. -- Download options (individual or zipped batch).

* **Video Cleanup Module** (Priority: High) -- Support for MP4, MOV, AVI, MKV, WEBM, MPEG, M4V (max 10GB/video). -- Frame-by-frame watermark/overlay detection, static/dynamic logo removal, artifact/AI branding cleanup. -- Audio, FPS, codec, and metadata preservation. Lossless/optimized output. -- Download processed video securely.

* **Authentication** (Priority: High) -- Supabase Auth: Email/password, magic link, Google, GitHub, Microsoft logins. -- Secure session management, password resets, and MFA readiness.

* **Dashboard & Job Tracking** (Priority: High) -- Real-time job status, progress, history. Retry/cancel jobs. View/download results. Storage usage indicators.

* **Admin Console** (Priority: High) -- Monitoring (all jobs/users), AI provider configuration, logs, user management, processing log access.

* **API** (Priority: High) -- Auth, upload, processing, job tracking, download, notifications, admin endpoints. Full OpenAPI spec.

* **Storage** (Priority: High) -- Supabase buckets for segmented raw/processed files, temp areas, exports, strict org/user/job structure.

* **Testing** (Priority: High) -- 90%+ unit test coverage, thorough integration, Playwright E2E workflow automation.

* **Security & Compliance** (Priority: High) -- RLS, CSRF, input validation, signed URLs, malware scanning, audit logs, encryption at rest.

---

## User Experience

**Entry Point & First-Time User Experience**

* Users land on an engaging SaaS homepage with demo, pricing, FAQs, and signup CTA.
* New users onboard via email or SSO, with email/account verification.

**Core Experience**

* **Step 1:** Access dashboard (after login).
  * Simple, modern design with job stats and file upload area. Mobile and desktop-optimized.
* **Step 2:** Select/upload media (drag/drop or file browser; up to 5 images or 1 video within size limits).
  * UI provides clear format/size guidance, real-time upload status, and file validation feedback.
* **Step 3:** Configure cleanup (auto/manual selection, mask review, preview before/after where feasible).
  * Intuitive UI drawing tools for manual selection; progress indicators for AI-driven auto-detect/inpaint.
* **Step 4:** Trigger processing. Dashboard live-updates via Supabase Realtime with fine-grained status.
  * Progress bars, error/warning banners, and option to cancel/retry jobs.
* **Step 5:** Completion. Secure download links for cleaned files, options for batch/Zips, history browsing.
* **Step 6:** Access job history, re-downloads, and manage settings, API keys, notifications.

**Advanced Features & Edge Cases**

* Notify user if file is too large/unsupported, or contains a non-removable watermark.
* Proactively prompt for user consent on copyrighted/AI-generated detection.
* Handle upload/processing failures with actionable error messages and support links.

**UI/UX Highlights**

* Accessible, ARIA-compliant, keyboard-navigable components. Responsive and dark mode ready. Modern minimal style with high contrast for visibility.

---

## Narrative

Sara, a professional photographer, repeatedly receives clients’ requests to remove copyright stamps and outdated studio watermarks from their photos and promo videos for new campaigns. Previously, Sara spent hours in Photoshop and video editors—time lost from growing her business. With AI Media Cleanup Studio, Sara uploads her batch of images and a video in minutes, quickly marks stubborn logo areas, and watches the AI erase traces while keeping quality and metadata untouched. Real-time status updates ensure she’s in control, and every cleaned file is immediately, securely downloadable. Sara delights her clients, spends more time creating, and trusts the platform to meet the latest compliance standards—delivering business results for herself and user value her clients can see. For admins and her agency, robust audit logs and user controls ensure every operation is transparent and manageable, securing organizational trust.

---

## Success Metrics

### User-Centric Metrics

* % of uploads that complete without manual correction
* Average time from upload to download (image <30s, video <2x real-time)
* User satisfaction scores (CSAT > 4.5/5)
* Daily/weekly active users, organic referral rate

### Business Metrics

* Month-over-month MRR growth
* Activation to paid conversion rate
* Job concurrency supported without noticeable lag

### Technical Metrics

* ≥99.9% uptime, measured via synthetic/real-user monitoring

* <0.5% job error/failure rate

* 

> 90% code coverage on automated tests

### Tracking Plan

* File upload events
* Processing status transitions
* Download events (timestamp, user)
* Authentication/login attempts
* Admin actions (logs, config changes)
* Errors and exceptions
* API usage per endpoint

---

## Technical Considerations

### Technical Needs

* Modular pipeline architecture for AI image/video cleanup
* Supabase for Auth, PostgreSQL DB, storage, Realtime, Edge Functions, RLS enforcement
* Frontend: Next.js 15/React 19/TypeScript/TailwindCSS/ShadCN/TanStack Query/Zustand
* Backend: Supabase Edge Functions
* Processing layer (Python/Node) integrating OpenCV, YOLO, SAM2, LaMa, FFmpeg, ProPainter, E2FGVI, STTN

### Integration Points

* Supabase (auth, database, storage, realtime, edge)
* Third-party auth providers (Google, GitHub, Microsoft)
* AI/ML processing libraries (open source)

### Data Storage & Privacy

* Bucket-level file separation, data organized by user/job
* Encryption at rest, RLS for per-user content isolation
* Metadata preservation for all processed files
* Audit tracking of all major actions (write/delete/access)

### Scalability & Performance

* Queue-based, stateless processing workers
* CDN integration for download links
* Ready for horizontal scaling (stateless)
* Caching of interim results and thumbnails

### Potential Challenges

* False positive/negative watermark detection
* AI generalization across varied image/video types
* Processing failure edge cases and noisy inputs
* Strict compliance with legal use (authorized content only)

---

## Milestones & Sequencing

### Project Estimate

Medium: 2–4 weeks for MVP, with ongoing hardening/testing/CI before launch.

### Team Size & Composition

Small Team: 2–3 people (Product/UX, Full Stack Eng, QA/DevOps sharing roles)

### Suggested Phases

**Phase 1: Core MVP (2 weeks)**

* Deliver: Image cleanup, authentication, dashboard, job tracking, download, unit/integration tests
* Dependencies: Supabase setup, initial AI model selection **Phase 2: Video Module + Admin (1 week)**
* Deliver: Video upload, frame extraction/cleanup, audio restore, admin tools, advanced logs, Playwright E2E tests
* Dependencies: Video AI libraries ready, batch processing infra **Phase 3: Hardening, Compliance & Readiness (1 week)**
* Deliver: Security audit, accessibility review, scalability tests, full Docker/CI, documentation, production cutover
* Dependencies: Security audit team, test clouds, CDN

---