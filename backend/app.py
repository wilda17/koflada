from flask import Flask, render_template
from flask_cors import CORS
from backend.api.routes_products import products_api
from backend.api.routes_sales import sales_api
from backend.database.db import init_db

app = Flask(
    __name__,
    template_folder="../frontend/kassa/templates",
    static_folder="../frontend/webinterface/static",
)

CORS(app)

app.register_blueprint(products_api, url_prefix="/api/products")
app.register_blueprint(sales_api, url_prefix="/api/sales")


@app.route("/")
def kassa():
    return render_template("kassa.html")


@app.route("/admin")
def admin():
    return render_template("admin.html")


if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=5000, debug=True)
