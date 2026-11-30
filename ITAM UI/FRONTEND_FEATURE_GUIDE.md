# Frontend Feature Guide for Remaining Pages

Use this guide with the supplied design reference when creating the remaining pages for the Air Peace IT Asset Management (ITAM) frontend. Treat the reference as the source for page-specific visual composition. Treat the implemented frontend as the source for shared components, styling, interaction patterns, and existing behavior. Reuse the current React/TypeScript structure and CSS tokens where practical.

## Product and roles

ITAM is an internal asset-management workspace for Air Peace. The frontend currently distinguishes Admin, Department Officer, and Staff roles in authentication/workspace data. The implemented admin asset and assignment pages are the operational design baseline. A separate Staff self-service experience exists; it is not the Department Officer experience.

The Department Officer navigation requested for the remaining pages is:

1. Dashboard
2. Departmental Assets
3. Assignments
4. Maintenance
5. Reports

Department Officer pages should focus on the officer's own department and its assets, assignment records, maintenance activity, and reporting. Keep department context visible and make data appear scoped to that department. Do not imply that an officer can administer the entire organization or change global inventory unless the design reference explicitly grants that capability.

## Existing implementation map

| Area | Current implementation | Notes for new work |
| --- | --- | --- |
| Application shell | `src/components/layout/AppLayout.tsx`, `Sidebar.tsx`, `Header.tsx` | Fixed collapsible left sidebar, slim top header, responsive mobile navigation, notification and profile popovers. |
| Design tokens and styles | `src/index.css`, `src/App.css` | Shared colors, spacing, typography, badges, buttons, cards, tables, drawers, and responsive rules are primarily global CSS. |
| Admin IT Assets | `src/pages/assets/ITAssets.tsx` and `src/components/assets/*` | Implemented search, sorting, filters, table/grid switch, pagination, summary metrics, asset creation and import/export affordances. |
| Admin Assignments | `src/pages/assignments/Assignments.tsx`, `src/components/assignments/NewAssignmentDrawer.tsx` | Implemented searchable, sortable, filterable assignment table, metrics, export affordance, and new-assignment drawer. Assignment detail modal/drawer is missing. |
| Staff self-service | `src/pages/staff/*`, `src/components/staff/*` | Staff dashboard, My Assets, Maintenance Requests, and several request/detail drawers. These are patterns to reuse, not officer pages to rename. |
| Routing and role navigation | `src/App.tsx`, `src/components/layout/Sidebar.tsx` | Current routes and sidebar switch between admin and Staff. Department Officer navigation/routes are not yet implemented. |
| Shared data/types | `src/types/asset.ts`, `src/data/*`, `src/contexts/StaffWorkspaceContext.tsx` | Current data is largely mock/demo data. Preserve domain terms and types when relevant; avoid treating mock totals as real production totals. |

## Design language to preserve

- **Typography:** Inter throughout. Use clear page titles, compact labels, readable body text, and restrained semibold emphasis.
- **Palette:** bright Air Peace blue (`#0f62fe`) for primary actions and active navigation; white surfaces; near-white app backgrounds; pale gray borders; dark charcoal text. Red is used sparingly for Air Peace branding and destructive/alert states.
- **Layout:** persistent narrow sidebar that expands on hover/click, a 60px header, and a spacious content canvas. New pages should align their content to the existing page header and card patterns.
- **Surface treatment:** white cards with subtle gray borders, rounded corners (roughly 12–18px), light shadows only for overlays/popovers, and pill-shaped controls/badges. Avoid heavy gradients, dark dashboards, or decorative effects absent from the reference.
- **Navigation:** active item uses a pale blue background and blue icon/label. Sidebar icons are simple filled/custom line icons around 20px.
- **Data presentation:** compact KPI cards above a white content card; tables use muted headers, thin dividers, status badges, small circular avatars where people appear, and ellipsis for long cell content. Use a grid only where the existing page offers a table/grid choice or the reference calls for it.
- **Controls:** pill outline buttons, compact search, sort dropdowns, filter button with active count, pagination, and discreet toast/notice feedback. Reuse existing primitives (`Button`, `Badge`, `KpiStatGrid`, `SearchInput`, `Dropdown`, `AssetPagination`, `AssetStatusBadge`) before creating parallel versions.
- **Overlays:** use a side drawer for focused create/report/detail flows, matching existing staff and assignment drawers. Keep overlays scrollable, provide a clear close action, and preserve keyboard/focus/accessibility behavior.
- **Responsive behavior:** preserve the mobile sidebar trigger/backdrop. Allow wide tables to scroll horizontally inside their table region; collapse multi-column KPI/card layouts at smaller widths rather than shrinking text to illegibility.

The current base tokens live in `src/index.css`: primary `#0f62fe`, app background `#fcfcfd`, surface `#fff`, muted background `#f4f5f7`, border `#eceef2`, primary text `#14171f`, secondary text `#5e6470`, and muted text `#8b929e`. Existing status colors are green, gray, orange, blue, and red on pale fills. Use these tokens rather than introducing a new palette.

## Current admin patterns and boundaries

### IT Assets

The admin IT Assets page establishes the inventory-list pattern:

- Page title with actions for adding/importing/exporting and a more-options menu.
- Four summary metrics: Total Assets, In Use, Under Maintenance, and Unassigned.
- Search, sort, filters, table/grid view, and pagination.
- Inventory records show identity (asset ID/serial/name/category), status, assignment/location, condition, and warranty information.
- Filters cover status, category, condition, warranty, dates, and department/location.

### Assignments

The admin Assignments page establishes the assignment-list pattern:

- Page title and actions including new assignment and export.
- Four summary metrics: Total Assignments, Active Assignments, Returned Assets, and Recent Assignments (last 30 days).
- Search, sort, status/department filters, pagination, and an assignment table.
- Rows show assignment ID, serial, asset, assignee, department, location, date, assigning officer, and status.
- The table currently has no row detail interaction. A view-assignment-details modal/drawer is explicitly outstanding; include it when completing this admin workflow, matching the existing drawer/modal language and showing the selected record's asset, assignee/department, location, dates, status, and assignment history if supported by the reference/data.

The current admin pages are not a complete role-permission specification. Use the design reference and product rules for action permissions; do not infer that every admin action belongs to Department Officers.

## Department Officer pages to create

Design each page as a real, coherent feature page, not a generic “Coming Soon” placeholder. Keep department-scoped data and actions consistent across the five routes. Where behavior or metrics are unspecified, favor clear read-only summaries and use the reference rather than inventing privileged workflows.

### 1. Dashboard

Purpose: give the officer a quick view of their department's IT asset position and items requiring attention.

Suggested content, subject to the reference:

- Greeting/page heading with the officer's department context.
- KPI cards for departmental asset count, in-use/available assets, assets under maintenance, and open/recent assignment or maintenance items.
- A concise asset status/category visualization if supported by the reference and real data; prioritize legibility over chart decoration.
- Recent assignments and maintenance requests with status and dates, each linking to the relevant page/detail.
- Clear attention states for overdue or pending items only when data supports them.

### 2. Departmental Assets

Purpose: let the officer inspect the inventory allocated to their department.

- Use the existing IT Assets table, search, sorting, filters, badges, pagination, and optional grid pattern as appropriate.
- Scope rows and summary metrics to the officer's department. Keep assignment/person/location, asset condition, and warranty information visible when useful.
- Include a clear empty state for a department with no matching assets and a reset-filters affordance.
- Provide asset detail access if the reference calls for it. Avoid global inventory creation/import controls unless explicitly authorized by the reference.

### 3. Assignments

Purpose: review department assignments and their lifecycle.

- Follow the admin assignment table's visual structure, adapted to a department-scoped view.
- Useful columns include assignment ID, asset/serial, assigned person or department, location, assignment date, status, and assigning party, based on available data/reference.
- Support search and practical status filtering; keep returned and active assignments distinguishable.
- Provide an assignment detail modal/drawer for row inspection, reusing the admin detail pattern when implemented. Do not add create, reassign, or return actions unless the reference grants them.

### 4. Maintenance

Purpose: monitor maintenance requests affecting the department's assets.

- Present request ID, affected asset, issue/category, submitted date, status, and next relevant update.
- Use the existing maintenance status badge, filter/search controls, KPI cards, and request timeline/detail drawer patterns where applicable.
- Make request status and history easy to scan. Show evidence/description in the detail view when present.
- Distinguish requests raised by department staff from any action an officer is allowed to take; do not invent approval or resolution controls.

### 5. Reports

Purpose: help the officer understand and share the department's asset and maintenance position.

- Use the reference to determine report layout and chart types. Keep all figures department-scoped and label time ranges/units.
- Useful report areas may include inventory by status/category, assignment/return trends, condition/warranty exposure, and maintenance volume/status.
- Include a clear date range or reporting period when shown by the reference, and an export/download action only if supported by the reference or established patterns.
- Provide useful empty/no-data states; do not show fabricated precision or imply organization-wide coverage.

## Reuse and implementation guidance

- Keep the existing React + TypeScript + Vite conventions, routes under `src/pages`, shared components under `src/components`, and CSS conventions already in the frontend.
- Reuse the app shell, existing asset/maintenance types and status badges, search/filter/table patterns, and drawer conventions. Extend shared components only when a pattern truly applies to multiple pages.
- Separate Department Officer routes/navigation from Staff routes/navigation. Staff currently has **Dashboard, My Assets, Maintenance Requests**; do not replace or relabel those as the requested officer menu.
- Apply a department scope consistently to the officer's dashboard, assets, assignments, maintenance, and reports. Avoid showing unrelated departments in officer data.
- Keep interactive controls functional and accessible: buttons should have clear labels, tables should retain semantic headers, overlays should close by keyboard where appropriate, and controls should expose active/selected state.
- Existing records and totals are demo data and sometimes intentionally seeded with large KPI totals. Do not present them as authoritative production facts. Use the supplied reference/mock data and label sample content when needed.

## Useful frontend files

- `src/App.tsx` — route registration and default redirect
- `src/components/layout/Sidebar.tsx` — current role-specific menus
- `src/components/layout/AppLayout.tsx` — shared shell and mounted drawers
- `src/index.css` — design tokens and foundational styles
- `src/App.css` — shell, page, table, card, and responsive styles
- `src/pages/assets/ITAssets.tsx` — admin inventory interactions
- `src/pages/assignments/Assignments.tsx` — admin assignment interactions
- `src/components/assignments/NewAssignmentDrawer.tsx` — assignment drawer pattern
- `src/pages/staff/StaffDashboard.tsx` — dashboard composition/chart and recent activity patterns
- `src/pages/staff/MyAssets.tsx` — asset list and asset action patterns
- `src/pages/staff/MaintenanceRequests.tsx` — maintenance list/filter pattern
- `src/components/staff/MaintenanceRequestDetailDrawer.tsx` and `src/components/ui/RequestTimeline.tsx` — request detail/history pattern
- `src/types/asset.ts` and `src/data/` — current domain shapes and sample records

