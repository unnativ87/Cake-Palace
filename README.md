# Cake Palace

A full-stack online cake ordering and management platform.

## Features

- Customer registration and login
- JWT-based authentication
- Cake catalog and category filtering
- Cake customization and eggless options
- Shopping cart and checkout
- Cash on delivery
- Customer order history
- Admin product and order management
- Seasonal campaign management
- Automatic WhatsApp order notifications
- Responsive user interface

## Technology Stack

- Frontend: React, Vite, CSS
- Backend: Java 21, Spring Boot, JDBC
- Database: Oracle XE
- Authentication: JWT
- Notifications: Meta WhatsApp Cloud API
- Build tools: Maven and npm
- Code formatting: Spotless and Prettier

## Project Structure

    Cake-Palace/
    |-- cakecraft-backend/
    |-- cakecraft-frontend/
    |-- database/
    |-- .gitignore
    |-- README.md

## Prerequisites

- Java 21
- Maven 3.9+
- Node.js 22 or 24 LTS
- Oracle Database XE 21c
- Git

## Database Setup

For a new installation, open database/setup.sql,
replace the placeholder password and execute it
as SYSDBA in Oracle SQLPlus.

The backend initializes application tables and
starter catalog data automatically.

## Backend Setup

Open a terminal inside cakecraft-backend.

Configure the environment variables listed in
.env.example. Spring Boot does not automatically
load this file.

Required configuration:

- DB_URL
- DB_USER
- DB_PASSWORD
- JWT_SECRET
- ADMIN_EMAIL
- ADMIN_PASSWORD
- CORS_ALLOWED_ORIGINS

Use strong, unique passwords and a random JWT secret.

Start the backend:

    mvn spring-boot:run

Backend URL:

    http://localhost:8082

## Frontend Setup

Open a separate terminal inside cakecraft-frontend.

Copy .env.example to .env.local and configure
VITE_API_URL.

Install dependencies and start the application:

    npm ci
    npm run dev

On Windows PowerShell, npm.cmd can be used instead.

Frontend URL:

    http://localhost:5174

## Production Build

Backend:

    mvn clean package

Run the generated executable JAR from target/.

Frontend:

    npm ci
    npm run build

Deploy the generated dist/ directory using
a static web server such as Nginx.

Set VITE_API_URL before building the frontend.
Configure CORS_ALLOWED_ORIGINS with the deployed
frontend origin.

Use HTTPS and secure environment variables
for production deployment.

## WhatsApp Integration

WhatsApp notifications are optional.

Configure:

- WHATSAPP_ENABLED
- WHATSAPP_ACCESS_TOKEN
- WHATSAPP_PHONE_NUMBER_ID
- WHATSAPP_RECIPIENT

Keep notifications disabled during initial setup.
Use verified test recipients during development.

Production messaging requires appropriate Meta
configuration, recipient consent and approved
templates where required.

Never commit access tokens or real credentials.

## Code Formatting

Backend:

    mvn spotless:apply
    mvn spotless:check

Frontend:

    npm run format
    npm run format:check

## Current Limitations

- Cash on delivery only
- Sample catalog and pricing
- Production WhatsApp configuration pending
- Automated integration testing pending
- Production security review pending

## Security

Environment files, credentials, generated build
files and local backups must not be committed.

This project is maintained as a private repository.
