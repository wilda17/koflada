import sqlite3
from flask import g
import os
import sqlite3
from flask import g

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
DB = os.path.join(BASE_DIR, "koflada.db")


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DB)
        g.db.row_factory = sqlite3.Row
    return g.db


def init_db():
    db = sqlite3.connect(DB)

    db.execute(
        """
    CREATE TABLE IF NOT EXISTS products(
        id INTEGER PRIMARY KEY,
        name TEXT,
        price REAL,
        barcode TEXT,
        image BLOB
    )
    """
    )

    db.execute(
        """
    CREATE TABLE IF NOT EXISTS orders(
    id INTEGER PRIMARY KEY,
    created TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) """
    )

    db.execute(
        """
    CREATE TABLE IF NOT EXISTS sales(
    id INTEGER PRIMARY KEY,
    order_id INTEGER,
    id_product INTEGER,
    qty INTEGER,

    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(id_product) REFERENCES products(id)
    )
    """
    )

    db.commit()
