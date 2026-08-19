# Activity01 - Spring Boot REST API

This repository contains the implementation of a Spring Boot REST API built with Spring Data JPA and MySQL.

## Tech Stack
* **Framework:** Spring Boot
* **Database:** MySQL
* **ORM:** Spring Data JPA
* **Tools:** VS Code, Postman

## Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/register` | Register a new user |
| `POST` | `/api/login` | Authenticate an existing user |
| `GET` | `/api/user/{id}` | Fetch user details by ID |

## Request Examples

### 1. Register User
`POST /api/register`
```json
{
  "name": "Mark Verano",
  "email": "testuser@example.com",
  "password": "password123"
}

{
  "email": "testuser@example.com",
  "password": "password123"
}
