# GymPro Manager

Full-stack gym management system built with React, Vite, Tailwind CSS, Zustand, Node.js, Express, JWT, bcrypt, and MongoDB.

## Demo Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@gympro.com | password |
| Coach | coach1@gympro.com | password |
| Coach | coach2@gympro.com | password |
| Member | member1@gympro.com | password |

## MongoDB Setup

The backend now uses MongoDB through Mongoose. It reads this value from `backend/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/gympro_manager
```

## Option A: Local MongoDB

Start MongoDB on your machine, then run:

```bash
npm run setup:env
npm run install:all
npm run db:seed
npm run dev:backend
```

Open a second terminal:

```bash
npm run dev:frontend
```

## Option B: Docker MongoDB

```bash
docker compose up -d mongo
npm run setup:env:docker
npm run install:all
npm run db:seed
npm run dev:backend
```

Open a second terminal:

```bash
npm run dev:frontend
```

## URLs

```text
Frontend: http://localhost:5173
Backend:  http://localhost:5000/api
Health:   http://localhost:5000/api/health
```

## Notes

- No phpMyAdmin import is needed anymore.
- No MySQL server is needed anymore.
- Rerun `npm run db:seed` any time you want to reset demo data.
