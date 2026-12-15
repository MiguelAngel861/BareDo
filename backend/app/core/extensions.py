import os
import sqlite3

from flask_alembic import Alembic
from flask_jwt_extended import JWTManager
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_sqlalchemy_lite import SQLAlchemy
from sqlalchemy import event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


@event.listens_for(Engine, "connect")
def _set_sqlite_pragma(dbapi_connection, connection_record):
    if isinstance(dbapi_connection, sqlite3.Connection):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON;")
        cursor.close()


db = SQLAlchemy(session_options={"expire_on_commit": False})
alembic = Alembic(metadatas=Base.metadata)


def init_alembic(app):
    """Initialize alembic with migrations at backend/migrations/."""
    app.config.setdefault("ALEMBIC", {}).setdefault("script_location", "../migrations")
    alembic.init_app(app)


jwt = JWTManager()
# storage_uri configurable vía RATELIMIT_STORAGE_URI. Default memory:// (dev).
# En producción con múltiples workers gunicorn, usar Redis (p.ej. redis://localhost:6379/0)
# para que el rate-limit se comparta entre procesos.
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["200 per minute", "50 per second"],
    storage_uri=os.environ.get("RATELIMIT_STORAGE_URI", "memory://"),
)


def init_limiter(app):
    """Initialize limiter with app config."""
    limiter.enabled = app.config.get("RATELIMIT_ENABLED", True)
    limiter.init_app(app)
