# DSF ERP – Frontend Technology Stack

This document lists the technologies used in the DSF ERP web application (frontend), what each one is used for, and why it was chosen.

---

## 1. Core Framework

| Technology | What it is used for | Why we use it |
|---|---|---|
| **React 19** | Main UI library. The whole application (dashboard, sales, purchases, inventory, finance, HR, etc.) is built as reusable components. | An ERP has many screens with similar tables, forms and modals. React lets us build each piece once and reuse it everywhere, which keeps the app consistent and faster to extend. It is the most widely used UI library, so developers are easy to find and long-term support is strong. |
| **React DOM** | Renders the React application in the browser. | Required companion of React for web apps. |
| **JavaScript (ES Modules)** | Programming language of the project. | Native language of the browser; works directly with React and the rest of the ecosystem. |

## 2. Build & Development Tools

| Technology | What it is used for | Why we use it |
|---|---|---|
| **Vite 8** | Development server and production build tool. | Very fast startup and instant reload during development, and produces a small, optimized build for production. Saves development time and gives users faster page loads. |
| **@vitejs/plugin-react** | Enables React support (JSX, fast refresh) in Vite. | Lets us see changes in the browser instantly without losing the current screen state. |
| **ESLint** (with React Hooks & React Refresh plugins) | Code quality checks. | Catches bugs and bad patterns before they reach users, and keeps the code style uniform across the team. |
| **Vitest** | Automated testing framework. | Runs tests quickly using the same setup as Vite, so important logic can be verified automatically on every change. |

## 3. Routing & Navigation

| Technology | What it is used for | Why we use it |
|---|---|---|
| **React Router 7** | Page navigation, protected routes (login required) and role-based access to screens. Pages are lazy-loaded. | An ERP has dozens of pages that need their own URLs, bookmarks and browser back/forward support. It also lets us block pages for users who are not logged in or lack permission, and load pages on demand so the app opens faster. |

## 4. Server Communication

| Technology | What it is used for | Why we use it |
|---|---|---|
| **Axios** | All REST API calls to the backend. A central client attaches the login token to every request and handles errors/expired sessions. | One central place for authentication and error handling, so we do not repeat that logic in every screen. Automatic JSON handling and request/response interceptors make API code cleaner and safer. |
| **TanStack React Query 5** | Fetches, caches and refreshes server data (lists, reports, dashboards). | Gives loading/error states, caching and automatic refetch out of the box. Screens refresh correctly after create/update/delete and avoid unnecessary repeat requests, which reduces server load and keeps data accurate. |
| **Socket.IO Client** | Real-time connection with the backend, used for live updates such as notifications. | Users see new notifications and updates instantly without refreshing the page. It reconnects automatically if the connection drops. |

## 5. State Management

| Technology | What it is used for | Why we use it |
|---|---|---|
| **Zustand** | Global state: logged-in user and session, user permissions (RBAC), light/dark theme, layout (sidebar) state. | Small, simple and fast. It shares data like the current user and permissions across all pages without the heavy setup of larger state libraries, and can remember settings (e.g. theme) between visits. |

## 6. Forms & Validation

| Technology | What it is used for | Why we use it |
|---|---|---|
| **React Hook Form** | Handles all data-entry forms (orders, vendors, customers, assets, employees, etc.). | ERP forms are large. This library keeps them fast (no full re-render on every keystroke) and makes it easy to handle errors, defaults and submit states. |
| **Zod** | Defines validation rules (required fields, formats, number limits) for each form. | Wrong or incomplete data is caught before it reaches the backend. Each rule is written once, in one readable place, with clear error messages for the user. |
| **@hookform/resolvers** | Connects Zod validation rules with React Hook Form. | Lets the two libraries work together so validation runs automatically inside every form. |

## 7. Styling & UI

| Technology | What it is used for | Why we use it |
|---|---|---|
| **Tailwind CSS 4** | Styling of the entire interface; responsive layout and dark/light theme. | Fast to build and change screens, keeps spacing/colors consistent, works on desktop and mobile, and produces a very small CSS file because only used styles are included. |
| **Lucide React** | Icon library used across menus, buttons and tables. | Clean, consistent icon set; only the icons we use are included, so it does not slow down the app. |
| **clsx** | Helper for combining/conditionally applying CSS classes. | Keeps styling code short and readable when a component changes look based on state (active, disabled, error, etc.). |
| **Custom reusable UI library** | In-house tables (with server-side sorting and pagination), modals, drawers, inputs, selects, badges, toasts, loaders, tooltips, filter bars, timelines, etc. | Gives every module the same look and behavior, and a new screen can be built quickly from ready components. Changes made in one component update the whole application. |
| **Storybook** *(planned)* | Documentation and preview of the reusable UI components (tables, modals, inputs, etc.) in isolation. | Lets designers, testers and developers view and test each component on its own, keeps the UI library well documented, and makes it easier to maintain a consistent look as the ERP grows. |

## 8. Charts & Dashboards

| Technology | What it is used for | Why we use it |
|---|---|---|
| **Recharts** | Business charts on the dashboard: line charts, pie charts (inventory split), margin and break-even charts. | Built for React, easy to customize and responsive. Management can see sales, margin and inventory trends visually instead of reading raw numbers. |

## 9. Reports & Export

| Technology | What it is used for | Why we use it |
|---|---|---|
| **jsPDF** | Generates downloadable PDFs in the browser, e.g. Purchase Orders and Sales Orders. | Users can print or share official documents instantly, without waiting for a server to generate them. |
| **SheetJS (xlsx)** | Exports table data to Excel and imports spreadsheet files. | Businesses already work in Excel. Users can download reports for analysis and upload bulk data instead of typing it manually. |

## 10. Fonts, Deployment & Automation

| Technology | What it is used for | Why we use it |
|---|---|---|
| **Google Fonts** (Archivo Black) | Brand/heading typography. Body text uses the system font (Segoe UI). | Gives headings a strong brand look, while system fonts for body text keep pages fast and readable. |
| **GitHub Actions (CI/CD)** *(in progress)* | Runs lint checks, tests and a production build on every code push. Automatic deployment is not complete yet. | Broken code is caught early, so only checked code gets deployed. Reduces manual work and release risk. |
| **Cloudflare Pages** *(in progress)* | Hosting target for the built frontend. Setup is not complete yet, so the application is not live. | Fast delivery through a global network, HTTPS included, and simple automated deployments. |

## 11. Automated Communication (Email, WhatsApp & Notifications)

These run on the backend and are triggered by actions users take in the application.

| Technology | What it is used for | Why we use it |
|---|---|---|
| **Automatic Email** (Nodemailer) | When a Purchase Request / Purchase Order is created, an email is automatically sent to the vendor — for a **query or quotation (RFQ)**, or for the **order of the items to be purchased**. | Vendors get the request instantly without anyone sending it manually. Saves time, avoids missed or delayed orders, and keeps a clear record of what was sent. |
| **Automatic WhatsApp Messages** | Sends documents and messages to customers/contacts over WhatsApp automatically, e.g. **invoice sending**. | Most customers read WhatsApp faster than email, so invoices and updates reach them quickly without manual follow-up. |
| **Notifications** (Socket.IO) | Live in-app notifications for other business events, in addition to invoice sending. | Users are informed immediately about important events without refreshing the page. |

## 12. Application Architecture

- **Feature-based folder structure** – each business module (Sales, Purchases, Inventory, Finance, Production, HR/Attendance, Vendors, Customers, Warehouses, Reports, etc.) lives in its own folder with its own API calls, queries, mutations, validators and pages. *Why:* modules can be developed, tested and maintained independently without affecting each other.
- **Role-Based Access Control (RBAC)** – menus, pages and actions are shown according to the user's permissions. *Why:* each employee only sees and does what their role allows, which protects sensitive business data.
- **Error Boundary** – prevents a single error from crashing the whole app and shows a friendly fallback. *Why:* users never see a blank screen if one part fails.
- **Environment-based configuration** – API and socket URLs are set through environment variables (`.env`). *Why:* the same code runs on development, test and production without changes.
- **Code splitting (lazy loading)** – pages load on demand. *Why:* faster first load, since users only download the screens they actually open.

---

## Quick Summary

**React 19 + Vite + Tailwind CSS** for the app and UI, **React Router** for navigation, **Axios + React Query + Socket.IO** for backend communication, **Zustand** for state, **React Hook Form + Zod** for forms, **Recharts** for charts, and **jsPDF + SheetJS** for PDF/Excel export. Automatic **email** (to vendors on PR/PO), **WhatsApp** (e.g. invoices) and live **notifications** are triggered from the application. **GitHub Actions** and **Cloudflare Pages** (automated checks and hosting) are still in progress.

Overall, the stack was chosen to keep the application fast, consistent across all modules, secure by role, and easy to maintain and extend as the ERP grows.
