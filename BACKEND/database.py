import sqlite3
from datetime import datetime
from pathlib import Path


# Database will be created inside the project folder
BASE_DIR = Path(__file__).resolve().parent.parent
DATABASE = BASE_DIR / "debugai.db"


def get_connection():
    return sqlite3.connect(DATABASE)


def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS debugging_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            language TEXT NOT NULL,
            code TEXT NOT NULL,
            error TEXT NOT NULL,
            analysis TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


def save_debugging_session(language, code, error, analysis):

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO debugging_sessions
        (language, code, error, analysis, created_at)
        VALUES (?, ?, ?, ?, ?)
    """, (
        language,
        code,
        error,
        analysis,
        datetime.now().isoformat()
    ))

    conn.commit()
    conn.close()


def get_debugging_history():

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT
            id,
            language,
            code,
            error,
            analysis,
            created_at
        FROM debugging_sessions
        ORDER BY id DESC
    """)

    rows = cursor.fetchall()

    conn.close()

    return rows