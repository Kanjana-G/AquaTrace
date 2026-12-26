# AquaTrace Frontend

React + Vite frontend for the AquaTrace groundwater monitoring platform.

## Setup

1. Open a terminal in this `frontend` folder.
2. Run `npm install`.
3. Copy `.env.example` to `.env` (or create `.env`) and set:
   `VITE_API_URL=http://localhost:5000`
4. Start the development server with `npm run dev`.
5. Open the URL printed by Vite, usually `http://localhost:5173`.

Keep the backend running on port 5000 in a separate terminal.

## Notes

- Public registration always creates a normal `user` account. The frontend does not offer role selection.
- Admin-only navigation and routes are guarded in the UI, but the backend must remain the authority for role checks.
- API requests use the backend routes under `/api/auth`, `/api/stations`, `/api/posts`, and `/api/reports`.
- Image uploads use `multipart/form-data` with the field name `image`.
- The frontend expects login/register responses to contain `token` and `user`. If your backend response uses a different property shape, adjust `src/context/AuthContext.jsx`.
