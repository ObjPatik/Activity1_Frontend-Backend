# Activity 01: Authenticated Service Request Module

A full-stack application built with **ReactJS** (Vite) and **Spring Boot 3 REST API** featuring **Spring Security**, **JWT (JSON Web Token)** authentication, and strict **server-side resource ownership authorization**.

---

## 🛠️ Technology Stack

- **Frontend:** ReactJS (Vite, React Router v7, Axios)
- **Backend:** Spring Boot 3.2.4 (Java 17, Spring Data JPA)
- **Security:** Spring Security 6, JJWT (HMAC SHA-256), BCrypt Password Hashing
- **Database:** MySQL

---

## 🔒 Security Architecture & Flow

```
ReactJS (Vite)  ──[Authorization: Bearer <JWT>]──>  Spring Security  ──>  JwtAuthenticationFilter  ──>  ServiceRequestController  ──>  ServiceRequestService (Ownership Check)  ──>  MySQL DB
```

1. **Authentication:**
   - Registration securely hashes passwords using `BCryptPasswordEncoder`.
   - Login validates credentials and generates a signed JWT token containing the user's email as subject.
2. **Stateless Authorization:**
   - Frontend attaches `Authorization: Bearer <token>` on all requests.
   - `JwtAuthenticationFilter` validates the JWT and sets the authentication context.
3. **Server-Side Ownership Enforcement:**
   - Ownership is determined solely from `SecurityContextHolder.getContext().getAuthentication()`.
   - Users cannot view, modify, or delete requests belonging to another user. If an unauthorized user accesses another user's request by ID, the API rejects the operation with `403 Forbidden`.

---

## 📡 API Endpoints

### 1. Authentication Endpoints (Public)

| Method | Endpoint | Description | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/register` | Register a new account | `{ "name", "email", "password" }` | `201 Created` with user details |
| `POST` | `/api/login` | Authenticate and obtain JWT | `{ "email", "password" }` | `200 OK` with `{ token, id, name, email }` |

### 2. Service Request Endpoints (Protected - Requires JWT)

| Method | Endpoint | Description | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/requests` | Create a new service request | `{ "title", "category", "description" }` | `201 Created` with saved request |
| `GET` | `/api/requests` | List current user's requests | None | `200 OK` with list of user's requests |
| `GET` | `/api/requests/{id}` | Get request details by ID | None | `200 OK` (if owner) / `403 Forbidden` (if not owner) |
| `PUT` | `/api/requests/{id}` | Update an existing request | `{ "title", "category", "description" }` | `200 OK` (if owner) / `403 Forbidden` (if not owner) |
| `DELETE` | `/api/requests/{id}` | Delete a service request | None | `200 OK` (if owner) / `403 Forbidden` (if not owner) |

---

## 🚀 Installation & Running Instructions

### Prerequisites
- Java 17+
- Node.js 18+ and npm
- MySQL Server running locally on port 3306

### 1. Database Setup
Ensure MySQL is running with database `database_verano`:
```properties
# Backend configurations in Activity1/src/main/resources/application.properties
spring.datasource.url=jdbc:mysql://localhost:3306/database_verano?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=verano
spring.datasource.password=Mark_1022
```

### 2. Start Backend (Spring Boot)
Open a terminal in the `Activity1` directory:
```bash
cd Activity1
./mvnw spring-boot:run
```
The backend starts at `http://localhost:8080`.

### 3. Start Frontend (ReactJS)
Open a separate terminal in the `activity01-frontend` directory:
```bash
cd activity01-frontend
npm install
npm run dev
```
The frontend starts at `http://localhost:5173`.

---

## 🧪 Functional & Ownership Verification

You can execute the automated test script to verify authentication and ownership across two user accounts:
```powershell
powershell -ExecutionPolicy Bypass -File .\test_api.ps1
```

### Verification Scenarios Tested:
1. **User A** registers and logs in to get `Token A`.
2. **User B** registers and logs in to get `Token B`.
3. Unauthenticated requests to `/api/requests` return `403 Forbidden`.
4. **User A** creates Request #1 (`Broken Monitor`).
5. **User A** views their own requests (`GET /api/requests`) -> Sees Request #1.
6. **User B** views their own requests (`GET /api/requests`) -> Returns 0 items (does not see User A's requests).
7. **User B** attempts `GET /api/requests/{id_of_A}` -> Rejected with `403 Forbidden`.
8. **User B** attempts `PUT /api/requests/{id_of_A}` -> Rejected with `403 Forbidden`.
9. **User B** attempts `DELETE /api/requests/{id_of_A}` -> Rejected with `403 Forbidden`.
10. **User A** successfully updates Request #1 (`PUT /api/requests/{id_of_A}`).
11. **User A** successfully deletes Request #2 (`DELETE /api/requests/{id_of_A}`).
