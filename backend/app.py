from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from pymongo import MongoClient
from routes.auth import auth_bp
from routes.progress import progress_bp
import os

app = Flask(__name__)
CORS(app)

# ── CONFIG ──────────────────────────────
app.config["JWT_SECRET_KEY"] = os.environ.get("JWT_SECRET", "inclulearn-secret-key-2025")
app.config["MONGO_URI"]      = os.environ.get("MONGO_URI", "mongodb://localhost:27017/inclulearn")

# ── EXTENSIONS ──────────────────────────
jwt = JWTManager(app)
client = MongoClient(app.config["MONGO_URI"])
app.db = client.get_database("inclulearn")

# ── BLUEPRINTS ──────────────────────────
app.register_blueprint(auth_bp,     url_prefix="/api/auth")
app.register_blueprint(progress_bp, url_prefix="/api/progress")

@app.route("/")
def index():
    return {"message": "IncluLearn API running ✓", "version": "2.0"}

if __name__ == "__main__":
    app.run(debug=True, port=5000)
