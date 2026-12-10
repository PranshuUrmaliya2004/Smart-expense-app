# Pennywise

A small expense-sharing app for groups. Add people, record a shared purchase, choose how to split it, and see who should pay whom back.

## What it does

- Create groups and add or remove members.
- Edit group and member details.
- Record expenses paid by a group member.
- Split each expense evenly, by percentage, or with custom amounts.
- See each member's balance and suggested payments.
- Record a payment as pending or completed.
- Edit or remove expenses and settlements.
- Permanently delete an account and its groups after confirming the password.
- View totals and recorded payments across groups.
- Compare each member's paid amount, share, and current balance.
- Sign up, sign in, and manage account details with private group data.

## What you need

- Node.js 20.19 or newer
- npm 9 or newer
- A MongoDB Atlas cluster and database user, or MongoDB running locally

## Run it locally

1. In the project folder, install the packages:

   ```sh
   npm install
   ```

2. In PowerShell, copy the example environment file:

   ```powershell
   Copy-Item server\.env.example server\.env
   ```

   Replace the placeholders in `MONGODB_URI` in `server/.env` with your Atlas database username, password, and cluster host. In Atlas, add your development IP address under Network Access and create a database user under Database Access. URL-encode special characters in the password.

   Generate a JWT secret and put the result in `JWT_SECRET`:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   The API will not start without a random JWT secret of at least 32 bytes. Keep it private alongside the MongoDB URI.

   Keep `server/.env` private; it is ignored by Git. Never put your Atlas password in source code or commit it.

3. Start the API and React app:

   ```sh
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) and create your account. The first account claims existing groups that do not yet have an owner; later accounts can access only their own groups. Sign-in uses an HTTP-only cookie and sessions expire after seven days. The API runs at [http://localhost:5000](http://localhost:5000).

For a production frontend build, run `npm run build`. Start the API with `npm start`.

## Publish the app with Render

The app and API run as one Render web service. The included `render.yaml` builds the React client and serves it from Express; MongoDB stays in Atlas.

1. Push the project to a GitHub repository. A private repository is fine; keep `server/.env` out of Git.
2. In Render, choose **New → Blueprint**, connect the repository, and apply `render.yaml`.
3. When prompted, enter the Atlas `MONGODB_URI`. Render generates the `JWT_SECRET` for the deployed service.
4. In Atlas Network Access, allow only the outbound IP addresses shown for your Render service. Do not use `0.0.0.0/0` for a public database.
5. Open the public `onrender.com` URL shown in Render and create your first account.

Render needs access to a Git repository to build updates. Keep the GitHub repository private if you only want the running app to be public.

## Project layout

```text
client/
  src/App.jsx       Routes, shared state, and page actions
  src/api.js        API requests and display formatting
  src/pages/        Login, dashboard, groups, and account settings
  src/styles.css    Responsive styling
server/
  src/index.js      Express startup and production client hosting
  src/authRoutes.js Sign-up, sign-in, and profile endpoints
  src/middleware/   JWT session authentication
  src/config/       MongoDB connection setup
  src/models/       One Mongoose model per file, including User
  src/routes.js     API endpoints and input checks
  src/ledger.js     Balance and payment suggestion calculations
```

## Balance calculation

For each expense, the amount is added to the payer's balance and each participant's share is subtracted. A positive balance means the group owes that member; a negative balance means that member owes the group. Completed payments reduce the payer's debt and the recipient's credit. Pending payments are shown in the history but do not change balances until marked complete.

Even splits work in cents, so any leftover cent is assigned to participants in order. Percentage splits use the largest-remainder method to make the individual shares add up to the exact expense total. Custom shares must add up to the total.

## API outline

- `POST /api/auth/register` — create an account
- `POST /api/auth/login`, `POST /api/auth/logout` — start or end a session
- `GET /api/auth/me`, `PUT /api/auth/profile` — view or update the signed-in account
- `DELETE /api/auth/account` — permanently remove the signed-in account and its data
- `GET /api/groups` — list groups and their spending totals
- `POST /api/groups` — create a group
- `GET /api/groups/:id` — group members, expenses, balances, and settlements
- `PUT /api/groups/:id`, `DELETE /api/groups/:id` — update or remove a group
- `POST /api/groups/:id/members` — add a member
- `PUT /api/members/:id`, `DELETE /api/members/:id` — update or remove a member
- `POST /api/groups/:id/expenses` — add an expense
- `PUT /api/expenses/:id`, `DELETE /api/expenses/:id` — update or remove an expense
- `POST /api/groups/:id/settlements` — record a payment
- `PATCH /api/settlements/:id`, `DELETE /api/settlements/:id` — update or remove a payment
