# Jamaica Resilience Connect

**A disaster preparedness, community reporting and risk monitoring prototype for Jamaica.**

Jamaica Resilience Connect is a university Information Systems group project modelled on the public
disaster-preparedness functions of Jamaica's Office of Disaster Preparedness and Emergency Management
(ODPEM). It brings three connected experiences onto one shared database: a public information website,
a citizen application for reporting and tracking local incidents, and a secure dashboard for emergency
reviewers and administrators.

> **Academic prototype.** This is a student project built for demonstration and assessment. It is not an
> official ODPEM system, and no notice, status or assessment in it should be treated as official
> emergency information. See [Data provenance](#data-provenance-and-limitations) for which records are
> sourced from official publications and which are simulated.

---

## Main features

### Public website
- Hurricane information, preparedness guidance and community updates.
- Searchable shelter directory with a Mapbox map, list fallback, and Open/Closed status.
- Historical disaster records with their documented impacts and sources.
- About the project, its data sources and its limitations.

### Citizen application
- Registration and sign-in, parish and community selection saved to the profile.
- Nearby shelter discovery filtered by parish, community and status.
- Incident reporting with category, location, description, photographs and an optional AI-assisted summary.
- Personal report tracking with reference numbers, review history and status.
- Emergency notices, alerts and personal notifications.
- Light and dark mode throughout, responsive from phone to desktop.

### Reviewer and administrator dashboard
- Incident review queue: assign, prioritise, request information, verify, reject, resolve and close reports.
- Notice publication workflow (Draft → Submitted → Approved → Published → Withdrawn/Expired).
- Shelter management, including ODPEM status synchronisation.
- Community, parish, historical disaster and data-source records.
- Risk assessments from transparent rule-based scoring, with human approval required.
- Simulated river, rainfall and bridge monitoring for demonstration.
- User and role management, audit log, and security (authentication attempt) log.

---

## Technology stack

| Layer | Technology |
| --- | --- |
| Framework | TanStack Start (React 19, file-based routes, server functions, server routes) |
| Language | JavaScript / JSX |
| Styling | Tailwind CSS with a token-based design system, shadcn/ui components |
| Icons | lucide-react |
| Charts | Recharts |
| Maps | Mapbox GL JS |
| Data & auth | Base44 managed backend (entities, row-level security, authentication, file storage, AI) |
| Hosting | Base44 on Cloudflare Workers |

---

## Project structure

```
.
├── base44/
│   └── entities/           # Database schemas (JSON) including row-level access rules
├── src/
│   ├── routes/             # One file per URL (file-based routing)
│   │   ├── _site/          # Public website pages
│   │   ├── _authed/
│   │   │   ├── app/        # Citizen application (login required)
│   │   │   └── dashboard/  # Reviewer and administrator dashboard (staff only)
│   │   ├── login.jsx, register.jsx, forgot-password.jsx, reset-password.jsx, mfa.jsx
│   │   └── admin/login.jsx # Dedicated administrator sign-in
│   ├── components/
│   │   ├── app/            # Citizen shell: top bar, navigation
│   │   ├── auth/           # Sign-in, registration, MFA and gate components
│   │   ├── dashboard/      # Dashboard navigation and panels
│   │   ├── maps/           # Mapbox map, map shell, brand overlay
│   │   ├── public/         # Public navigation, footer, notices
│   │   ├── shared/         # Reusable cards, selects, status pills
│   │   └── ui/             # shadcn/ui primitives
│   ├── hooks/              # Shared React hooks
│   ├── lib/                # Server functions, auth gates, formatting, domain rules
│   ├── index.css           # Design tokens (light and dark)
│   └── routes/__root.jsx   # Document, providers, theme
├── .env.example            # Environment variable template (no secrets)
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## Getting started

### Prerequisites
- Node.js 20 or newer
- A Base44 account with access to this app

### Install

```bash
npm install
```

### Environment variables

Copy the template and fill in what you need:

```bash
cp .env.example .env.local
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_BASE44_APP_ID` | Injected by Base44 | Identifies the linked app. Provided automatically when the app is linked or run through Base44. |
| `VITE_BASE44_APP_BASE_URL` | Injected by Base44 | Base URL of the app's backend. Provided automatically. |
| `VITE_BASE44_FUNCTIONS_VERSION` | Optional | Pins a backend functions version. Provided automatically. |
| `VITE_MAPBOX_TOKEN` | Optional | A Mapbox **public** token (`pk.…`). A public fallback token ships in `src/lib/mapbox.js`; restrict your own token to your domains in the Mapbox account. |

No secret keys belong in this project. Database access, authentication and AI calls are made through
the Base44 SDK with the signed-in user's session; there are no service-role keys in the source.

### Run locally

```bash
npm run dev
```

The app and its backend run together. If the app is not linked yet:

```bash
base44 login
base44 link
```

### Build

```bash
npm run build     # production build
npm run lint      # lint
```

---

## Database

The database is defined by the schemas in `base44/entities/`. Each schema declares its fields **and** its
row-level access rules (`rls`), which the backend enforces for every read and write — the interface is
never the only protection.

| Entity | Purpose |
| --- | --- |
| `Parish`, `Community` | Reference geography (14 parishes; communities from the STATIN 2022 dataset) |
| `Shelter` | Shelter directory, location, capacity and operational status |
| `Incident` | Citizen incident reports and their review state |
| `IncidentAttachment` | Photographs attached to a report (private storage) |
| `IncidentReview` | Review history for a report |
| `Notification` | Per-user notifications |
| `Notice` | Emergency notices and their publication workflow |
| `PreparednessTopic` | Preparedness guidance content |
| `HistoricalDisaster` | Documented historical disaster events |
| `RiskAssessment` | Rule-based risk assessments and their approval state |
| `RiverRecord`, `RainfallRecord`, `Bridge` | Simulated monitoring records |
| `DataSource` | Provenance register for imported and simulated data |
| `AuditLog` | Record of administrative actions |
| `AuthAttempt` | Security log of sign-in attempts |

### Access model

| Role | Access |
| --- | --- |
| **Citizen** (`role: user`) | Public content; own reports, own attachments, own notifications; own profile. |
| **Emergency Reviewer** (`staff_role: reviewer`) | Report review functions, risk assessment review, and read access to submitted reports. |
| **Administrator** (`role: admin`) | The full dashboard, record management, user and role management, audit and security logs. |

Role fields (`role`, `staff_role`, `account_status`) can only be changed by an administrator, both in the
interface and at the database level. Every privileged backend operation re-checks the caller's role on
the server.

---

## Authentication

Authentication is provided by the Base44 platform: passwords are hashed and stored by the platform, and
sessions are issued as platform tokens. This project does not implement its own password handling.

- **Citizen sign-in** — `/login`, `/register` (email code verification), `/forgot-password`, `/reset-password`.
- **Administrator sign-in** — `/admin/login`, a separate interface that verifies the account holds the
  Administrator role on the server before opening the dashboard. Five failed attempts within fifteen
  minutes lock further attempts temporarily; every attempt is written to the security log.
- **MFA** — supported by the platform; the sign-in flows handle the second step when it is required.
- **Sign-out** — ends the platform session, clears cached data, and reloads to a public page. Protected
  pages re-verify the session on navigation, including after a back/forward restore.
- **Idle timeout** — staff sessions sign out after 30 minutes without activity.

To make an account an administrator, an existing administrator sets its role in the dashboard's user
management. Login methods and MFA enforcement are configured in the app's Authentication settings.

---

## Backend

Server-side logic lives in `src/lib/server-fns.js`, `src/lib/server-fns-auth.js` and
`src/lib/server-fns-shelter-status.js`, with shared helpers in `src/lib/*.server.js`.

- Every privileged function is wrapped in an authentication middleware and checks the caller's role
  against the database before acting.
- Administrative actions are written to `AuditLog`; sign-in attempts to `AuthAttempt`.
- AI assistance (report summarisation, classification suggestions, risk explanations) is advisory only —
  nothing AI-generated is published or applied without an authorised human approving it.
- Uploaded incident photographs use private storage and are served through short-lived signed links.

---

## Data provenance and limitations

| Data | Status |
| --- | --- |
| Parishes and communities | Imported from official published datasets (STATIN 2022 census). |
| Shelters | ODPEM published shelter listings; operational status synced from ODPEM's public shelter map. |
| Historical disasters | Documented events with their original sources recorded per record. |
| Preparedness guidance | Summaries of public guidance, with source and year recorded per topic. |
| River, rainfall and bridge monitoring | **Simulated demonstration data**, labelled as such in the interface. There is no live sensor feed. |
| AI summaries and suggestions | Generated by a language model; always presented as suggestions requiring human review. |

Known limitations:
- Monitoring figures are simulated and must not be used for real decisions.
- Shelter status reflects the most recent sync; it is not a live feed.
- Map tiles require a working network connection. Every map view has a list alternative.

---

## Deployment

The application is built for Base44 hosting on Cloudflare Workers, using the Base44 Vite plugin and the
platform's backend services.

**Services that require Base44:** database (entities and their access rules), authentication and
sessions, file storage, AI integration, and the server runtime. These are not part of this repository —
the repository contains the application source, the database schemas, and the server functions that call
the platform SDK.

To deploy elsewhere, those services would need to be replaced or re-implemented; the code as published is
not a standalone application. Publishing is done from the Base44 editor, which deploys the current saved
version.

---

## Licence and attribution

Built as an academic prototype. Referenced organisations and their published material (ODPEM, STATIN, SDC
and others) remain the property of their respective owners and are used here for educational purposes
with their sources recorded in the application.
