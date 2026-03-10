from flask import Blueprint, request, jsonify
from backend.database.db import get_db

sales_api = Blueprint("sales_api", __name__)


@sales_api.route("/", methods=["POST"])
def create_sale():

    data = request.json
    items = data["items"]

    db = get_db()

    # neue Bestellung erstellen
    cur = db.execute("INSERT INTO orders DEFAULT VALUES")
    order_id = cur.lastrowid

    for item in items:
        db.execute(
            "INSERT INTO sales (order_id,id_product,qty) VALUES (?,?,?)",
            (order_id, item["id"], item["qty"]),
        )

    db.commit()

    return {"status": "ok"}


@sales_api.route("/orders", methods=["GET"])
def get_orders():

    db = get_db()

    rows = db.execute(
        """
    SELECT
        orders.id,
        orders.created,
        SUM(products.price * sales.qty) as total
    FROM orders
    JOIN sales ON sales.order_id = orders.id
    JOIN products ON products.id = sales.id_product
    GROUP BY orders.id
    ORDER BY orders.created DESC
    """
    ).fetchall()

    result = []

    for r in rows:
        result.append({"id": r["id"], "created": r["created"], "total": r["total"]})

    return jsonify(result)


@sales_api.route("/orders/<int:order_id>", methods=["GET"])
def get_order_items(order_id):

    db = get_db()

    rows = db.execute(
        """
    SELECT
        products.name,
        products.price,
        sales.qty
    FROM sales
    JOIN products ON products.id = sales.id_product
    WHERE sales.order_id = ?
    """,
        (order_id,),
    ).fetchall()

    result = []

    for r in rows:
        result.append(
            {
                "name": r["name"],
                "price": r["price"],
                "qty": r["qty"],
                "total": r["price"] * r["qty"],
            }
        )

    return jsonify(result)
