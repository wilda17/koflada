
from flask import Blueprint, request, jsonify
from backend.database.db import get_db

sales_api = Blueprint("sales_api", __name__)

@sales_api.route("/", methods=["POST"])
def create_sale():
    data = request.json
    db = get_db()

    db.execute(
        "INSERT INTO sales (total,payment) VALUES (?,?)",
        (data["total"], data["payment"])
    )

    db.commit()
    return jsonify({"status":"sale_saved"})
