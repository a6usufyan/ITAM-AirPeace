# Air Peace IT Asset Management (ITAM)

> **Project guidance for AI coding agents:** Read this document before making changes. Keep implementation within the approved scope, inspect the existing code before editing, and do not invent workflows, pages, data, or integrations.

## 1. Project overview

This is a final-year Software Engineering project: a web-based **IT Asset Management (ITAM) system**, using Air Peace Limited as the case study.

The system is intended to help manage IT assets and their assignment, maintenance reporting and records, and related accountability. The approved scope is **IT assets only**.

The project is being developed as a working prototype for academic demonstration. Air Peace-specific procedures and requirements must be based on findings from the case study/interviews, not assumptions.

## 2. Scope boundaries

### In scope
- IT asset inventory and asset details
- Asset categorisation
- Asset allocation and assignment history
- Asset returns and reassignment
- IT asset maintenance/fault reporting
- Maintenance records and resolution information
- Employee and department information needed for IT asset management
- Role-based access for Admin, Department Officer and Staff
- Relevant IT asset reports, where requirements are established

### Explicitly out of scope unless the project owner approves a change
- Operational/aviation equipment management
- Consumables management
- Procurement workflows, purchase orders, vendors or contracts
- Finance, accounting, budgeting or payment features
- HR management beyond employee records necessary for ITAM
- Airline operations, flight management or airport operations
- Unrequested integrations, external services, automations or AI features
- Elaborate workflows not supported by the case-study evidence

Do not bring modules or features from the earlier rejected, broader project into this version.

## 3. User roles and responsibilities

There are three roles:

### Admin
- Organisation-wide access to the IT asset register.
- Manually registers and manages employee accounts.
- Manages departments and relevant organisation records.
- Manages asset inventory and asset categories.
- Manages organisation-wide assignments, returns and reassignment.
- Manages maintenance records.
- Reviews reported faults and other submitted reports.
- Has access to system administration features that are actually required and approved.

### Department Officer
- Works within their assigned department.
- Allocates available assets to employees within their department.
- Views and manages department-level assignment information.
- Reports faults and monitors relevant maintenance requests.
- Must not access or modify other departments' restricted data.

### Staff
- Views assets assigned to them.
- Reports faults involving assigned IT assets.
- Tracks their maintenance requests.
- Submits new or replacement IT asset requests and tracks their request status (approved prototype workflow).
- Submits missing-asset incident reports for assigned IT assets (approved prototype workflow).
- Cannot manage the organisation-wide asset register, allocate assets, manage employee accounts or edit official maintenance records.

Enforce access restrictions on the backend as well as in the UI. Hiding navigation items is not sufficient authorization.

## 4. Proposed workflows vs. confirmed requirements

The following prototype workflows have been **approved by the project owner** for implementation in the application (with dedicated backend tables and API endpoints), while still remaining clearly distinguished from confirmed Air Peace internal policy unless validated by case-study evidence:

- Staff requesting new or replacement IT assets (`asset_requests`).
- Missing-asset incident reporting and investigation tracking (`missing_asset_reports`).

The following details remain design proposals and must not be represented as confirmed Air Peace policy unless validated by case-study evidence:

- Exact maintenance-request status transitions.
- Specific asset-request approval/fulfilment stages.
- Return condition checklists, required return locations or return policies.
- Due dates, overdue allocation rules, notification policies or escalation procedures.
- Any specific approval hierarchy beyond the established role responsibilities.

Use neutral, configurable or clearly labelled prototype behaviour when implementing a proposal. Do not assert that Air Peace follows it.

## 5. Assignment and asset lifecycle principles

- An **asset** is the equipment record; an **assignment** is a historical allocation of that asset to a recipient.
- Keep asset inventory data separate from assignment records.
- An asset may have multiple historical assignments but should have at most one active assignment at a time.
- Returning or reassigning an asset must not erase previous assignment history.
- Assignment history should preserve the recipient and department context at the time of assignment.
- Asset **status** and asset **condition** are different concepts.
- A returned asset is not automatically available if it requires maintenance or another disposition.
- Retirement or disposal should preserve relevant historical records rather than deleting them.

## 6. Maintenance principles

- A maintenance request is a report of a problem; a maintenance record/log documents work performed.
- Staff and Department Officers may report faults.
- Admin manages maintenance records.
- Requesters may view the progress and permitted resolution information of their own requests.
- Do not invent technician assignment, approval, escalation or resolution workflows without approved requirements.
- Do not allow requesters to edit official maintenance logs.

## 7. Technology stack

### Frontend
- React
- TypeScript
- Vite
- React Router
- Axios
- Lucide React

### Backend
- Laravel REST API
- Laravel Sanctum SPA cookie/session authentication
- MySQL

The application is developed on Windows 11, using VS Code and a local development environment.

**Do not replace this stack or add a framework/library without a clear need and the project owner's approval.**

## 8. Existing project architecture and implementation

The project has separate frontend and backend directories:

```text
itam-airpeace/
├── frontend/
└── backend/
```

### Frontend architecture currently established
- `src/contexts/AuthContext.tsx` — authentication state, login, logout and user refresh
- `src/lib/axios.ts` — Axios defaults for cookie-based authentication
- `src/components/auth/ProtectedRoute.tsx` — protected routes and optional role restriction
- `src/pages/Login.tsx` and login form components — login interface
- `src/App.tsx` — React Router configuration
- `src/main.tsx` — application entry point and providers
- `src/index.css` — global styles

The app uses session/cookie-based authentication with Sanctum. Do not replace it with token storage in `localStorage`, or bypass the authentication context.

A reusable layout/component structure is being developed, including:
- `components/layout/` — application shell, header, sidebar and sidebar items
- `components/ui/` — shared UI primitives
- feature-specific components for assets, assignments and other modules
- `pages/` — route-level pages
- `types/` — TypeScript types
- `data/` — mock/demo data when needed

Treat this structure as a guideline. **Inspect the actual repository before creating files**; reuse existing files and components and avoid duplication.

### Backend architecture currently established
- Laravel API routes in `backend/routes/api.php`
- Sanctum authentication
- Role middleware registered in `bootstrap/app.php`
- Eloquent models and relationships
- Migrations and seeders

## 9. Database entities already established

The current schema includes these tables:

1. `roles`
2. `departments`
3. `users`
4. `asset_categories`
5. `assets`
6. `asset_assignments`
7. `maintenance_requests`
8. `maintenance_logs`
9. `activity_logs`
10. `asset_requests`
11. `missing_asset_reports`

The database name and credentials are local configuration details; never expose or request secrets.

### Existing schema design principles
- `assets.department_id` identifies the responsible/owning department.
- `asset_assignments.department_id` preserves department context for the assignment.
- `condition` is separate from `status`.
- Asset statuses include: `available`, `assigned`, `under_maintenance`, `retired`, `disposed`.
- Asset conditions include: `new`, `good`, `fair`, `damaged`, `poor`.
- The application/service layer must ensure at most one active assignment per asset.
- Historical assignments must be retained.
- Employee accounts are manually registered by Admin.
- Maintenance requests include reporter and handler references where applicable.
- Asset requests (`asset_requests`) and missing-asset incident reports (`missing_asset_reports`) preserve requester/reporter, department context, and Admin reviewer/handler references.
- Activity logs preserve relevant actions.

Do not assume that unapproved future features have database tables without requirements confirmation and schema work.

## 10. UI and design direction

The owner is revamping existing Figma designs from the earlier project to fit the narrower approved ITAM scope.

Reference screenshots supplied by the owner are the visual specification for the pages they depict. When implementing a screenshot:
- Reproduce the visible layout, styling and interactions as faithfully as practical.
- Do not redesign it or add speculative controls.
- Use reusable components.
- Use the same underlying data for alternate views (such as grid and table).
- Use local demonstration/mock data only where necessary for a prototype; clearly distinguish it from actual Air Peace data.
- Avoid broken images and fabricated backend calls.
- Use sensible responsive behaviour, prioritising desktop fidelity when the references are desktop screenshots.

### Missing pages
If a destination/page has not been designed or explicitly specified:
- Render a simple reusable **Coming Soon** stub.
- Do not invent a full page, form, workflow or dashboard.
- A placeholder action/notification is acceptable for controls whose real behaviour has not been designed.

## 11. Agent operating instructions

Before editing:
1. Inspect the repository, package files, routing, authentication, existing components and styles.
2. Identify which requested files/components already exist.
3. Determine the smallest change set that accomplishes the task.
4. Respect existing working code.

During implementation:
- Implement only the requested page(s), interactions and visible requirements.
- Do not silently expand scope.
- Reuse existing components and conventions.
- Use TypeScript types and avoid `any` where practical.
- Keep components focused and understandable.
- Do not invent API endpoints, backend data, integrations or policies.
- Do not modify the backend for a frontend-only task.
- Do not change authentication or authorization architecture without approval.
- Never hardcode real personal data, credentials or confidential Air Peace data.
- Use clearly labelled mock data for prototype demonstrations.
- If a requirement is ambiguous or would materially change architecture, ask the owner instead of guessing.

After implementation:
1. Run the relevant type checks and production build.
2. Resolve errors caused by your changes.
3. Check interactions and console errors where possible.
4. Compare the result against provided references.
5. Summarise files changed, implemented behaviours, placeholders, assumptions and remaining issues.

## 12. Definition of success

A successful implementation:
- Fits the approved ITAM scope.
- Preserves existing authentication, routing and backend architecture.
- Respects role-based access.
- Matches the supplied designs when applicable.
- Uses reusable, maintainable components.
- Implements only specified interactions.
- Avoids invented business rules and unnecessary modules.
- Is understandable and defensible by the student/project owner.

---

**When uncertain, prefer the smallest faithful implementation over an elaborate invention. Ask before expanding the scope.**
