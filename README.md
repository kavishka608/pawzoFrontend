# Pawzo Frontend

React + Vite + Tailwind CSS (light theme) client for the **Pawzo** Laravel 11 API (`pawzo-backend-main`).
It covers every module the backend exposes: auth with email OTP, pets & health records, vaccinations,
reminders, medication dose schedules, shareable health QR, lost / found / stray reports with smart
matching and a map, pet services and bookings, pet rentals, business verification, a marketplace
(products and pets for sale), orders, reviews, complaints, notifications, the chatbot, and a full
admin console.

---

## 1. Quick start

```bash
# 1. Install dependencies (Node 18+ recommended)
npm install

# 2. Configure the API location
cp .env.example .env          # defaults work with `php artisan serve` on :8000

# 3. Run the dev server
npm run dev                   # http://localhost:5173
```

Production build:

```bash
npm run build                 # outputs to dist/
npm run preview               # serves dist/ locally
```

### Environment variables (`.env`)

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `/api` | Base URL for all API calls. Use a full URL (e.g. `https://api.pawzo.lk/api`) in production. |
| `VITE_STORAGE_URL` | `/storage` | Where uploaded files are served (`php artisan storage:link`). |
| `VITE_BACKEND_URL` | `http://127.0.0.1:8000` | Target of the Vite **dev proxy** for `/api` and `/storage`. |
| `VITE_MAP_DEFAULT_LAT` / `VITE_MAP_DEFAULT_LNG` | Colombo | Default map centre. |

In development the Vite proxy forwards `/api/*` and `/storage/*` to `VITE_BACKEND_URL`,
so no CORS setup is needed locally.

### Backend checklist

```bash
php artisan migrate --seed     # seeds business types, product categories, listing categories
php artisan storage:link       # makes uploads reachable at /storage
php artisan serve              # http://127.0.0.1:8000
php artisan schedule:work      # optional: reminder / medication / matching notifications
```

Set the backend `APP_URL` to the address the API is really served from (e.g. `http://127.0.0.1:8000`):
API resources build photo URLs from it, so a wrong value shows broken images.

`MAIL_MAILER=log` (the default in `.env.example`) writes OTP codes to `storage/logs/laravel.log`,
which is handy when testing registration locally.

To make a user an admin: `php artisan tinker` → `User::where('email','you@x.com')->update(['role'=>'admin'])`.

---

## 2. Authentication

The backend uses **Laravel Sanctum personal access tokens** (Bearer).

| Step | Endpoint | Frontend |
|---|---|---|
| Register | `POST /api/register` → `{ email }` | `/register` → redirects to `/verify-email` |
| Verify OTP | `POST /api/email/verify` → `{ user, token }` | `/verify-email` (6-digit input, resend with cooldown) |
| Login | `POST /api/login` → `{ user, token }`; `403 + email_not_verified` | `/login` (unverified users are sent to OTP screen) |
| Forgot / reset | `POST /api/forgot-password`, `POST /api/reset-password` | `/forgot-password`, `/reset-password` |
| Current user | `GET /api/user` | validated on app load |
| Logout | `POST /api/logout` | user menu |
| Social | `GET /api/auth/{google|facebook}/redirect` + `/callback` | buttons on login/register, `/auth/:provider/callback` |

- The token is stored in `localStorage` (`pawzo_token`) and attached by an axios interceptor
  (`src/services/apiClient.js`). Any `401` clears the session and returns the user to `/login`.
- Route guards (`src/components/layout/RouteGuards.jsx`): `ProtectedRoute`, `AdminRoute`
  (`role === 'admin'`), `GuestRoute`, and `VerifiedGate` for modules the backend locks behind
  email verification (lost/found, stray, map, services, rentals, reviews, notifications, orders, bookings).

**Social login:** set `GOOGLE_REDIRECT_URL` / `FACEBOOK_REDIRECT_URL` in the backend `.env` to
`http://localhost:5173/auth/google/callback` (or `/facebook/…`). The backend keeps the OAuth `state`
in its session cookie, so the two social calls use `withCredentials`. When the API is on a different
origin than the frontend, enable `supports_credentials` and list the frontend origin in Laravel's CORS
config (`php artisan config:publish cors`).

---

## 3. Project structure

```
src/
├── assets/                 logo
├── components/
│   ├── ui/                 Button, Input/Select/Textarea, Card, Badge, Modal, ConfirmDialog,
│   │                       DataTable (responsive), Pagination, Tabs, Skeletons, FileDropzone, …
│   ├── forms/              SchemaForm (declarative forms + validation), FormModal, LocationPicker (Leaflet)
│   ├── layout/             AppLayout, Sidebar, Topbar, PublicLayout, AuthLayout, RouteGuards, navigation
│   └── shared/             ChatWidget, PhotoGallery, ListingCard, FilterBar, ReviewsSection, ReportButton
├── context/                AuthContext (token + user), ThemeContext (light theme + sidebar state)
├── hooks/                  useForm (client + 422 server errors), useApiMutation (toasts + invalidation), useCategories
├── pages/
│   ├── auth/               login, register, OTP verify, forgot/reset, social callback
│   ├── public/             landing, shared health record (/share/:token), 404
│   ├── account/            dashboard, notifications, my reviews, complaints, profile & security
│   ├── pets/               pets, pet detail (overview, health records, vaccinations, reminders, health QR),
│   │                       reminders, name generator
│   ├── reports/            lost / found / stray (one config-driven module), smart matches, map
│   ├── services/           pet services, service detail + booking, bookings
│   ├── rentals/            rentals, rental detail + requests, rental requests
│   ├── marketplace/        products, pets for sale, businesses, my listings, orders
│   └── admin/              dashboard + every moderation/config module
├── services/               apiClient (axios), authService, petService, communityService,
│                           commerceService, adminService — one function per endpoint
├── types/models.js         JSDoc typedefs for every model / resource
├── utils/                  constants (backend enums), format helpers, Leaflet setup
├── App.jsx                 routes
└── main.jsx                providers (React Query, Router, Theme, Auth, Toaster)
```

---

## 4. Endpoint → screen map

| Module | Endpoints | Screens |
|---|---|---|
| Profile | `GET/PUT /profile`, `POST/DELETE /profile/avatar`, `PUT /password` | Profile & security |
| Pets | `apiResource pets`, `POST/DELETE pets/{pet}/photos`, `POST pets/{pet}/report`, `POST /pet-names/generate` | Pets, Pet detail, Name generator |
| Health | `pets.health-records` (+ `summary`, documents), `health-records/{id}/medication-schedule` | Pet detail → Health records |
| Vaccinations | `pets.vaccinations`, `…/upcoming` | Pet detail → Vaccinations |
| Reminders | `/reminders`, `/pets/{pet}/reminders`, `complete`, `dismiss` | Reminders, Pet detail |
| Health QR | `GET/POST/DELETE /pets/{pet}/health-qr`, `GET /public/pets/{token}` | Pet detail → Health QR, `/share/:token` |
| Lost / Found / Stray | `/lost-pets`, `/found-pets`, `/stray-reports` (+ `mine`, `status`, photos) | Report list & detail |
| Smart matching | `/{lost|found}-pets/{id}/matches` (+ `refresh`) | Report detail → Smart matches |
| Map | `GET /map/reports` (GeoJSON) | Nearby map |
| Services & bookings | `/services` (+ `mine`, photos), `POST /services/{id}/bookings`, `/service-bookings/{mine,incoming}`, `PATCH /service-bookings/{id}` | Pet services, Bookings |
| Rentals | `/rentals` (+ `mine`, photos, `requests`), `/rental-requests/mine`, `PATCH /rental-requests/{id}` | Rentals, Rental requests |
| Businesses | `/businesses`, `/business-types` | My business |
| Marketplace | `/products`, `/product-categories`, `/pet-sales` | Products, Pets for sale, My listings |
| Orders | `/marketplace-orders` (+ `mine`, `incoming`, `PATCH`) | Orders |
| Reviews | `/reviews` (+ `mine`) | Reviews on detail pages, My reviews |
| Complaints | `POST /complaints`, `GET /complaints/mine` | Report buttons, Complaints |
| Notifications | `/notifications` (+ `unread-count`, `read-all`, `read`, delete) | Bell, Notifications |
| Chatbot | `/chatbot/ask`, `/chatbot/conversations` | Floating assistant (guests use a `session_id`) |
| Admin | everything under `/admin/*` | Admin console (`/admin`) |

---

## 5. Implementation notes

- **Two pagination shapes** (Laravel paginator vs. API resource collections) are normalised by
  `normalizePage()` in `src/utils/format.js`.
- **Multipart updates:** PHP only parses multipart bodies on POST, so product / pet-sale updates
  with photos are sent as `POST` + `_method=PUT` (`toFormData(values, { method: 'PUT' })`).
- **Date formats:** lost/found/stray dates and booking times must be `Y-m-d\TH:i:sP`;
  `toIsoWithOffset()` converts `datetime-local` values with the browser's UTC offset.
- **Validation** mirrors the backend FormRequests (required fields, max lengths, phone regex
  `^\+?[0-9]{9,15}$`, password letters + numbers, date ordering). Any `422` from the API is mapped
  back onto the matching field.
- **Health QR links:** the API returns a backend URL; the app builds its own shareable link
  (`/share/:token`) that renders the same public data in the UI.
- **Images:** API resources return absolute `url`s; models that store raw paths (pets, products,
  pet sales, business documents, avatars) are resolved with `storageUrl()` against `VITE_STORAGE_URL`.

### Backend notes found during analysis

These don't block the frontend, but you may want to fix them server-side:

1. **`GET /products?mine=1` and `GET /pet-sales?mine=1` ignore the token.** Those routes sit outside
   `auth:sanctum`, so `$request->user()` is always `null` and only approved listings are returned.
   *My listings* filters by `user_id` client-side as a fallback, but unapproved listings won't appear
   until the controllers use `$request->user('sanctum')` (or `auth('sanctum')->user()`) — the same
   applies to the owner/admin check in `show()`.
2. **Reviews require a completed booking/order reference.** `DatabaseBookingVerifier` only accepts the
   `reference` of the reviewer's own *completed* service booking (whose scheduled time has passed) or
   marketplace order. Users copy it from the Bookings / Orders tables. For local testing you can set
   `ALLOW_UNVERIFIED_REVIEWS=true`.
3. `SaveLostPetRequest` / `SaveFoundPetRequest` declare `whatsapp_number` twice; the second (required)
   rule wins, so WhatsApp is **required** for lost and found reports — the form follows that.
4. Rental listings have no status endpoint (`status` is `prohibited` on update), so owners can't pause
   or close a rental from the API; the UI shows status read-only.

---

## 6. Scripts

| Command | Description |
|---|---|
| `npm run dev` | Vite dev server with API proxy |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint (React + hooks rules) |

Deploying `dist/` as a static site? Configure an SPA fallback so every route serves `index.html`
(e.g. Netlify `_redirects`: `/* /index.html 200`, or Nginx `try_files $uri /index.html;`).
