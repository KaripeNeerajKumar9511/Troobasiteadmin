# Trooba Admin

Next.js admin panel for the Django CMS.

```bash
cd admin
npm install
copy .env.example .env.local
npm run dev
```

Opens on http://localhost:3001

Login with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from [`backend/.env`](../backend/.env).
The Django API must be running on `NEXT_PUBLIC_API_URL` (default http://localhost:8000).
