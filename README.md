# GetZ

GetZ is a text-only social web app with a neon green and black visual language, a chronological feed, pagination instead of infinite scroll, and an Express API backed by Supabase Postgres and Supabase Auth.

## Stack

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: Supabase Postgres
- Auth: Supabase Auth

## Features

- Signup, login, logout, and profile editing through Supabase Auth
- Text-only posts with 280 character limit
- Edit, delete, like, and comment on posts
- Following and global feed tabs
- Pagination with `Load More`
- Follow and unfollow users
- Search for users and hashtags
- Clickable mentions and hashtags
- Notifications for likes, comments, follows, and mentions
- Rate limiting, sanitization, and Supabase token verification

## Folder Structure

```text
client/              React frontend
server/              Express API
supabase/migrations/ SQL schema for Supabase
.env.example         Root backend environment template
client/.env.example  Frontend environment template
```

## Setup

1. Install dependencies:

```bash
npm install
npm install --prefix client
npm install --prefix server
```

2. Create a root `.env` file from `.env.example`.

3. Create `client/.env` from `client/.env.example`.

4. Add your backend Supabase project values:

```env
SUPABASE_URL=https://biinzmoieyftyeepzjhn.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
CLIENT_URL=http://localhost:5173
PORT=4000
```

5. Add your frontend Supabase values in `client/.env`:

```env
VITE_API_URL=http://localhost:4000/api
VITE_SUPABASE_URL=https://biinzmoieyftyeepzjhn.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

6. Run the SQL migration in Supabase:

- Use the SQL editor or your preferred migration flow.
- Apply `supabase/migrations/20260422_create_getz_schema.sql`.
- If you already applied the original schema earlier, also run `supabase/migrations/20260422_add_profile_fields.sql`.
- To enable direct profile image uploads, also run `supabase/migrations/20260422_add_profile_picture_storage.sql`.

7. Start both apps:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`.

Backend runs on `http://localhost:4000`.

## API Routes

### Auth/Profile

- `GET /api/auth/me`
- `POST /api/auth/sync`
- `PATCH /api/auth/me`

### Posts

- `GET /api/posts/feed?tab=global|following&page=1`
- `GET /api/posts/explore`
- `GET /api/posts/hashtags/:tag`
- `POST /api/posts`
- `PATCH /api/posts/:postId`
- `DELETE /api/posts/:postId`
- `POST /api/posts/:postId/likes`
- `POST /api/posts/:postId/comments`
- `DELETE /api/posts/:postId/comments/:commentId`

### Users

- `GET /api/users/suggestions`
- `GET /api/users/:username`
- `POST /api/users/:username/follow`

### Search and Notifications

- `GET /api/search?q=term`
- `GET /api/notifications`
- `PATCH /api/notifications/read`

## Notes

- The backend uses Supabase through the service role key, so keep `.env` private.
- Signup and login happen on the frontend through Supabase Auth, while the backend trusts Supabase access tokens.
- The UI is dark-mode-only by design.
- The feed is chronological and intentionally text-first.
