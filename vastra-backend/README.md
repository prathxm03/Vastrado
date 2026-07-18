# Vastra Backend

FastAPI backend scaffold for the Vastra e-commerce app.

## Setup

1. Create a virtual environment.
2. Copy `.env.example` to `.env` and adjust values if needed.
3. Install dependencies from `requirements.txt`.
4. Run the app with Uvicorn.

## Run

```bash
uvicorn app.main:app --reload
```

## Database

SQLite is used by default for local development through `DATABASE_URL`. Switch to PostgreSQL by changing the URL in `.env`.
