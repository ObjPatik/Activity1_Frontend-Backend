# Frontend Documentation & API Integration Contract

This document outlines the ReactJS frontend architecture, routing, authentication flow, and API contracts used to communicate with the Spring Boot backend.

---

## 🎨 Tech Stack
- **Framework:** React 19 + Vite
- **Routing:** React Router DOM v7
- **HTTP Client:** Axios (with request & response interceptors)

---

## 🔐 Authentication & Session Handling
- **JWT Storage:** Tokens are stored in `localStorage` under the key `token`.
- **Axios Interceptor:** Automatically adds `Authorization: Bearer <token>` to all outgoing API requests.
- **Route Guards:**
  - `ProtectedRoute`: Prevents unauthenticated users from accessing `/requests` and `/dashboard`.
  - `PublicRoute`: Redirects authenticated users from `/login` or `/register` directly to `/requests`.
  - On `401 Unauthorized` responses, tokens are cleared and users are redirected to `/login`.

---

## 📄 Pages & Routes

| Route | Page Component | Access | Description |
| :--- | :--- | :--- | :--- |
| `/login` | `Login.jsx` | Public | Sign in form, issues JWT |
| `/register` | `Register.jsx` | Public | Account registration form |
| `/dashboard` | `Dashboard.jsx` | Protected | Authenticated welcome overview |
| `/requests` | `ServiceRequests.jsx` | Protected | My Service Requests list, Create form, Edit form, Delete actions |

---

## 🚀 Running the Frontend

```bash
cd activity01-frontend
npm install
npm run dev
```
Navigate to `http://localhost:5173`.
