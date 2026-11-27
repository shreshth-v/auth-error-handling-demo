# Authentication API

A Node.js and Express authentication API backed by MongoDB. It supports account registration, login/logout with an HTTP-only cookie, retrieving the current user, and password reset by email.

## Requirements

- Node.js 18 or newer
- MongoDB
- SMTP credentials for sending password-reset emails

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the required configuration.
3. Start the server:

   ```sh
   npm start
   ```

The API listens on port `5000` by default. Set `PORT` to use another port.

For Gmail SMTP, use an App Password (not your regular account password). Keep `.env` private and never commit credentials.

## Environment variables

See `.env.example` for the required variable names:

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP server port |
| `NODE_ENV` | Set to `production` when deployed |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `JWT_EXPIRES_IN` | JWT expiration duration, such as `1d` |
| `EMAIL_HOST` | SMTP server hostname |
| `EMAIL_PORT` | SMTP port (typically `465` for implicit TLS or `587` for STARTTLS) |
| `EMAIL_USER` | SMTP account username and sender address |
| `EMAIL_PASSWORD` | SMTP password or provider-issued app password |

## API

All endpoints are prefixed with `/api/auth`. Send and receive JSON unless noted.

| Method | Path | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | No | Create an account with `name`, `email`, and `password` |
| `POST` | `/login` | No | Log in with `email` and `password`; sets the auth cookie |
| `POST` | `/logout` | Auth cookie | Clear the auth cookie |
| `GET` | `/me` | Auth cookie | Return the current user |
| `POST` | `/forgot-password` | No | Request a reset email with `email` |
| `POST` | `/reset-password` | No | Reset the password with `token` and `newPassword` |

The reset token expires after 10 minutes. Passwords must contain at least 6 characters.
