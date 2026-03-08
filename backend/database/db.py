
import sqlite3
from flask import g
import os
import sqlite3
from flask import g

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
DB = os.path.join(BASE_DIR, "database", "kinderkassa.db")

def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DB)
        g.db.row_factory = sqlite3.Row
    return g.db

def init_db():
    db = sqlite3.connect(DB)

    db.execute("""
    CREATE TABLE IF NOT EXISTS products(
        id INTEGER PRIMARY KEY,
        name TEXT,
        price REAL,
        barcode TEXT,
        image BLOB
    )
    """)

    db.execute("""
    CREATE TABLE IF NOT EXISTS sales(
        id INTEGER PRIMARY KEY,
        total REAL,
        payment TEXT,
        created TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    db.commit()
