# Task Tracker

A responsive task manager built with Next.js App Router and React. It includes local demo accounts, per-account task lists, task details, search, filters, sorting, import/export backups, and browser persistence.

## Database-free mode

This project does not require MongoDB, a hosted database, environment variables, or a paid service.

- Create an account and sign in in the current browser.
- Account records are stored in browser localStorage. Passwords are PBKDF2-hashed with the Web Crypto API before being stored.
- The current session is stored in localStorage when "Remember me" is selected, otherwise in sessionStorage.
- Tasks are stored in localStorage under a key derived from the signed-in email, so local demo accounts have separate task lists.
- Task backup import/export lets you move your own tasks manually.

**Security limitation:** This is a client-side demo, not production authentication. Browser storage can be inspected or modified by the device owner. Accounts do not sync across browsers/devices, there is no server-side identity verification, and password recovery is not available. Do not use real or reused passwords or store sensitive information.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Next.js (usually http://localhost:3000).

## Main features

- Signup, login, remember-me, and logout without a backend.
- Separate task lists for each local demo account.
- Add, edit, complete, search, filter, sort, and delete tasks.
- Due-today and overdue shortcuts.
- JSON task backup export and import.
- Responsive UI and reduced-motion support.

## Persistence

Data stays in the browser profile where it was created. Clearing browser site data removes local accounts and tasks. Export a JSON backup before clearing site data or switching browsers.
