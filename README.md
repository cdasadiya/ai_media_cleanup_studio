# AI Media Cleanup Studio 🎨✨

[![Vite](https://img.shields.io/badge/Vite-5.4.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind--CSS-3.4.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-1.6.x-7E9B40?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

AI Media Cleanup Studio is a state-of-the-art web-based SaaS platform designed for digital creators, photographers, and publishers. It enables automated, lossless detection and removal of watermarks, branding overlays, logos, and timestamps from both images and videos, strictly preserving the original texture quality, framerate codecs, and camera metadata tags.

---

## 🚀 Key Features

*   **⚡ Fully Automated Photo Cleanup**: Drag-and-drop images (PNG, JPG, WEBP, HEIC up to 100MB) to immediately kick off YOLO watermark scan lines. Erase overlays instantly using a high-performance client-side color propagation inpainter.
*   **🎬 Temporal Video Cleanup**: Define resizable **Mask Zones** directly on top of the HTML5 video player to specify overlay logo positions. Simulates ProPainter and SAM 2 temporal neural networks to merge background grids frame-by-frame.
*   **📊 Compliance Audit Log**: Enterprise-ready security tracking. Monitors all uploads, status transitions, key revokes, and user authentication events with complete IP address logs.
*   **🛠️ Developer OpenAPI Sandbox**: Generate copyable JWT authorization tokens and trigger REST API endpoints dynamically using an interactive Swagger-style mock client tester.
*   **👑 Administrative Console**: Full infrastructure logs showing VRAM allocation meters, queue delays, edge node statuses, and options to swap underlying AI model variant configurations.

---

## 🛠️ Technology Stack

*   **Frontend**: React 19 (TypeScript) + Vite + TailwindCSS (v3) + Lucide Icons
*   **Background processing**: HTML5 Canvas Pixel Manipulator + LocalStorage DB Layer
*   **E2E Validation Suite**: Vitest (Unit & Integration validation specs)

---

## ⚙️ Installation & Local Setup

Prerequisites: Make sure you have **Node.js** (v18+) installed.

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/cdasadiya/ai_media_cleanup_studio.git
    cd ai_media_cleanup_studio
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Start the Local Development Server**:
    ```bash
    npm run dev
    ```
    Once started, navigate to `http://localhost:5173/` in your browser.

4.  **Build for Production**:
    ```bash
    npm run build
    ```
    Compiles the production-ready assets into the `dist/` folder.

---

## 🧪 Automated Testing

We have built a thorough validation suite containing 11 tests to verify coordinate constraint checks, upload sizes, database schemas, and admin modifications.

Run the unit tests:
```bash
npm run test
```

Test coverage outputs:
```bash
✓ src/tests/validations.test.ts (6)
✓ src/tests/db.test.ts (5)

Test Files  2 passed (2)
     Tests  11 passed (11)
```

---

## 💡 Quick Demo Shortcuts (Auth Roles)

When landing on the login page (`/login`), you can click the **Evaluator Shortcuts** at the bottom to sign in instantly without typing credentials:

1.  **Sara Photographer (Digital Creator)**: Enters as `creator@example.com` with Creator access (unlimited images, 10 videos/mo limits).
2.  **Agency (Media Publisher)**: Enters as `publisher@example.com` with Publisher access (enables audit exports and multi-user metrics).
3.  **Super Admin (Administrator)**: Enters as `admin@example.com` (enables model variant dropdown configs and system logs).

---

## 👤 Author & Contact Info

*   **Author**: cdasadiya
*   **GitHub**: [@cdasadiya](https://github.com/cdasadiya)
*   **Email**: [c.dasadiya74@gmail.com](mailto:c.dasadiya74@gmail.com)

---

&copy; 2026 AI Media Cleanup Studio. Developed for Hackathon-be10x. All rights reserved.
