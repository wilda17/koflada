
from flask import Blueprint, jsonify, request
from backend.database.db import get_db
import base64

products_api = Blueprint("products_api", __name__)

@products_api.route("/", methods=["GET"])
def list_products():
    db = get_db()
    rows = db.execute("SELECT * FROM products").fetchall()
    return jsonify([dict(r) for r in rows])

@products_api.route("/", methods=["POST"])
def create_product():

    data = request.json

    db = get_db()

    image_data = data.get("image")

    db.execute("""
        INSERT INTO products
        (name, price, barcode, image)
        VALUES (?,?,?,?)
    """, (
        data["name"],
        data["price"],
        data["barcode"],
        image_data
    ))

    db.commit()

    return {"status":"ok"}

@products_api.route("/<int:id>", methods=["DELETE"])
def delete_product(id):
    db = get_db()
    db.execute("DELETE FROM products WHERE id=?", (id,))
    db.commit()
    return {"status": "deleted"}


@products_api.route("/<int:id>", methods=["PUT"])
def update_product(id):
    data = request.json

    db = get_db()

    db.execute("""
        UPDATE products
        SET name=?, price=?, barcode=?
        WHERE id=?
    """, (
        data["name"],
        data["price"],
        data["barcode"],
        id
    ))

    db.commit()

    return {"status": "updated"}
