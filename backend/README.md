# DZ-Fellah Lite: backend

Django REST Framework + PostgreSQL. All commands run from `backend/`.

## Run locally

1. Python 3.12, then:
   `python -m venv .venv`
   `source .venv/bin/activate` (Windows: `.venv\Scripts\activate`)
   `pip install -r requirements.txt`
2. Create a PostgreSQL database (local or Neon).
3. Copy `.env.example` to `.env` and fill it in.
4. `python manage.py migrate` creates the tables.
5. `python manage.py seed` loads demo data and the season calendar.
6. `python manage.py runserver`, then open http://localhost:8000/docs

In `/docs`: call `/auth/login`, copy the token, click **Authorize**, paste it.

## Check the code

`black --check .`, `ruff check .`, `pytest` (pytest creates and deletes its own test database,
so the database user needs permission to create databases).

## Demo accounts (password `demo1234`)

| Email | Role |
|---|---|
| karim@example.com | Producer |
| amina@example.com | Producer |
| client@example.com | Customer |

## Deploy (Neon + Vercel)

- Vercel project, Root Directory: `backend`
- Variables: `DATABASE_URL` (Neon pooled), `SECRET_KEY`, `ALLOWED_HOSTS=.vercel.app`,
  `CORS_ORIGINS` (exact frontend URL)
- Run `python manage.py migrate` from your computer, with `DATABASE_URL` set to the
  Neon direct string. Vercel does not run migrations for you.

## Where is what

`urls.py` (addresses) → `views.py` (HTTP) → `*service*.py` / `checkout.py` (rules)
→ `repositories.py` (queries) → `models.py` (tables). Three apps: `accounts`, `catalog`, `shop`.

## Note

`data/seasons.csv` is a small made-up dirty sample. Replace it with the official file.
