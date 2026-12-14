# EXO Frontend Template

A Next.js template with credentials authentication, role and permission based access, an email editor, and common UI components.

**Demo:** https://frontend-exo-template.vercel.app/

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (Pages Router) |
| UI | React 19, Tailwind CSS v4 |
| Auth | NextAuth v4 with Nest credentials and effective grants |
| Forms | react-hook-form |
| Icons | @heroicons/react |
| Toasts | Sonner |
| Editor | Lexical |
| Testing | Cypress |

## Quick Start

### Automatic (recommended)

```bash
npx create-exo-frontend-template <project-name>
cd <project-name>
```

This clones the template and sets up `.env` for you.

### Manual

```bash
git clone https://github.com/Cszart/frontend-EXO-template
cd frontend-EXO-template
npm install
cp .env.example .env   # fill in your values
npm run dev
```

Open http://localhost:3000.

## Environment Variables

Copy `.env.example` to `.env` and fill in:

| Variable | Purpose |
|----------|---------|
| `NEXTAUTH_URL` | Base URL (default: `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | Secret for JWT signing |
| `API_BASE_URL` | Server-only Nest API base URL (default example: `http://127.0.0.1:5000`) |

Use a unique `NEXTAUTH_SECRET` in each environment. Run this frontend with the matching backend auth contract.

## Branding a New Project

To customize for a new client, edit **one file**:

```ts
// const/brand.ts
export const brand = {
  name: 'ClientName',
  rightsYear: '2026',
  logo: '/icons/svg/logo.svg',
  defaultAvatar: '/icons/svg/avatar.svg',
  emptyStateImage: '/icons/svg/no_data.svg',
};
```

Then:

1. Replace `public/icons/svg/logo.svg` with the client's logo
2. Replace `public/favicon.ico` with the client's favicon
3. Update the theme colors in `styles/global-tailwind.css`:
   ```css
   @theme {
     --color-primary: #yourColor;
     --color-blue: #yourColor;
     /* etc. */
   }
   ```

## Project Structure

```
components/
  auth/           SSR and render-time access checks
  common/         Typography, Button, Avatar, Spinner, EmptyState, Tabs, Separator
  common/dropdown Dropdown menu
  common/tables/  SimpleTable, PaginatedTable
  form/           InputText, InputEmail, InputPassword, InputList
  layout/         Layout, Sidebar (desktop + mobile), Header, Footer
  modals/         Reusable modal components
  screens/        Page-level components (auth, settings, email)
  text-editor/    Lexical-based rich text editor

const/            Configuration files
  brand.ts        Client brand values (name, logo, colors)
  header.ts       Navbar options
  sideBarNavigation.tsx  Sidebar nav items
  routes.ts       Route constants
  role.ts         Role enum
  permissions.ts  Permission enum

pages/            Next.js routes
  auth/           Sign in and sign up
  settings/       User, roles, permissions CRUD
  email/          Content editor, templates

auth/             Identity contract, session configuration, access rules
hooks/            Custom React hooks
interfaces/       TypeScript types
utils/            Utility functions (logger, options filter, auth helpers)
api_services/     API service layer
styles/           Tailwind config and global styles
public/           Static assets (icons, SVGs, favicon)
docs/             Documentation
```

## Pre-built Modules

### Authentication & Authorization

Email and password authenticate against Nest. Server-rendered pages, navigation, and controls use the same access rules. Nest checks the account's current grants when handling each protected request.

### User Management

Manage profiles and the roles and permissions catalogs at `/settings/user`, `/settings/roles`, and `/settings/permissions`. Administrators assign and remove roles independently from profile edits.

### Email Template Editor

Lexical-based rich text editor at `/email/contentEditor` for creating and editing HTML email templates. Supports download as HTML file.

## Available Scripts

| Command | Description |
|---------|------------|
| `npm run dev` | Start dev server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Run ESLint with auto-fix |
| `npm run test:auth` | Run the auth specs against local fixtures |

### Testing

```bash
npm run test:auth
```

The command starts the local fixture and Next.js, then runs the Cypress auth specs. See the auth guide for the fixture accounts and API contract.

## Documentation

- [`docs/updates-2026/auth.md`](docs/updates-2026/auth.md) — Auth system architecture
- [`docs/updates-2026/icons-and-toast.md`](docs/updates-2026/icons-and-toast.md) — Icon and toast patterns
- [`docs/updates-2026/improvement-guide.md`](docs/updates-2026/improvement-guide.md) — Change log and improvement tracker

## Authors

- [Cesar Salazar](https://github.com/Cszart)
- [Valentina Contreras](https://github.com/ValentinaSW)

## License

[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)
