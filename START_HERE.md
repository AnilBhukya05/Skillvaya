# Skillvaya v3 — Run in VS Code (Windows)

This is the React **JavaScript** + Tailwind CSS edition. The two apps are independent folders with separate package.json and lockfiles. Your existing local MongoDB server can be reused.

## Upgrade safely from the previous version

1. Stop both old VS Code terminals with Ctrl+C.
2. Keep your old Skillvaya folder as a backup; rename it to Skillvaya_old or extract this ZIP into a new directory. Do not overwrite an existing folder with your own edits.
3. Extract this ZIP. Open its **Skillvaya** folder in VS Code. You should see frontend and backend.
4. To reuse your current database and JWT signing secret, copy your previous **.env** file into the new **backend** folder only. Confirm MONGODB_URI=mongodb://127.0.0.1:27017/skillvaya. Do not copy that secret-bearing file into frontend or commit it to GitHub.
5. Alternatively, generate a fresh backend .env using npm run setup as described below. Existing accounts and hashed passwords in the same MongoDB database are unchanged, but a newly generated JWT secret invalidates old sessions; simply sign in again.

Existing role/module IDs, collection names, auth endpoint contracts, stored bookmarks, projects and learning records were retained. The application still uses one active roadmap per user. Selecting a different path replaces the active roadmap, so export your current plan first if you want a record.

## Terminal 1 — backend

From the project folder:

```powershell
cd backend
npm ci
npm run setup
npm run dev
```

setup will NOT overwrite an existing .env. If you generate a new one, the default connection is to the local MongoDB server you already use in Compass:

```text
MONGODB_URI=mongodb://127.0.0.1:27017/skillvaya
JWT_SECRET=generated-by-setup
CLIENT_ORIGIN=http://localhost:5173
PORT=4000
```

If you use Atlas instead, edit only MONGODB_URI to your private URI. Do not share your secret. Make sure your local database server is running (MongoDB Compass is only a client).

Expected backend output: MongoDB connected. Skillvaya API listening on 4000.
Check http://localhost:4000/api/health.

## Terminal 2 — frontend

Open a NEW terminal from the Skillvaya root folder:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The proxy sends /api requests to port 4000. Both terminals must stay running.

You do not need a frontend .env for local real-account usage. If using a deployed backend, copy frontend/.env.example into frontend/.env and set VITE_API_URL to the backend HTTPS URL ending in /api. Keep VITE_DEMO_MODE=false.

## Check real authentication

- Sign in using the email and password you registered in the previous Skillvaya version, if reusing that database.
- Alternatively sign up with a new email and password.
- Create a roadmap, complete the first module, save a resource, sign out and sign back in.
- Refresh Compass and inspect the skillvaya collections if you want to confirm persistence.

Optional: in a third terminal, cd backend and run npm run seed:dev-user to create a real development-only account using the running API. It prints a randomly generated password once; it will not overwrite an existing account.

To run the live integration checks against your own local development database:
```powershell
cd backend
npm run test:live
```
It creates a temporary test account and attempts cleanup after the check.

## Optional preview without the database

If you only want to evaluate the visual design, create frontend/.env with VITE_DEMO_MODE=true (from .env.example) and start the frontend. This is explicitly a browser-local demo. Do not treat it as a real authentication flow. Switch back to false and restart Vite for real account development.

## Next steps

Read README.md for file locations, catalog maintenance, API routes, deployment and test notes. You can edit each frontend component independently in JSX. Keep the old version until you have confirmed the new one works.
