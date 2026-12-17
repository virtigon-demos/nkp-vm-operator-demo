
import os

from fastapi import FastAPI, HTTPException
from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL
from sqlalchemy.exc import SQLAlchemyError


# Database configuration
DB_HOST = os.getenv("DB_HOST", "postgres-db.demo-app.svc.cluster.local")
DB_PORT = int(os.getenv("DB_PORT", "5432"))
DB_NAME = os.getenv("DB_NAME", "appdb")
DB_USER = os.getenv("DB_USER", "app_user")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")


# Construct the connection URL safely.
# URL.create handles special characters in passwords.
database_url = URL.create(
    drivername="postgresql+psycopg",
    username=DB_USER,
    password=DB_PASSWORD,
    host=DB_HOST,
    port=DB_PORT,
    database=DB_NAME,
)

engine = create_engine(
    database_url,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10,
)


app = FastAPI(
    title="Nutanix Infrastructure Inventory API",
    description="Backend API for the Nutanix VM Operator demo application",
    version="1.0.0",
)


@app.get("/")
def root():
    return {
        "application": "Nutanix Infrastructure Inventory",
        "status": "running",
        "version": "1.0.0",
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "inventory-api",
    }


@app.get("/db-health")
def db_health():
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text(
                    "SELECT current_user, current_database()"
                )
            ).mappings().one()

            return {
                "status": "connected",
                "database": result["current_database"],
                "user": result["current_user"],
            }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Unable to connect to PostgreSQL",
        )
