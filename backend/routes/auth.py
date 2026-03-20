from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models.user import User

auth_bp = Blueprint("auth", __name__)

def get_user_model():
    return User(current_app.db)

# ── REGISTER ────────────────────────────
@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    name     = data.get("name", "").strip()
    email    = data.get("email", "").strip().lower()
    password = data.get("password", "")
    mode     = data.get("disability_mode", "visual")

    if not name or not email or not password:
        return jsonify({"error": "Name, email and password are required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    user_model = get_user_model()
    user, error = user_model.create(name, email, password, mode)
    if error:
        return jsonify({"error": error}), 409

    token = create_access_token(identity=str(user["_id"]))
    return jsonify({
        "message": "Account created successfully",
        "token":   token,
        "user": {
            "name":            user["name"],
            "email":           user["email"],
            "disability_mode": user["disability_mode"],
            "progress":        user["progress"]
        }
    }), 201

# ── LOGIN ────────────────────────────────
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email    = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400

    user_model = get_user_model()
    user = user_model.find_by_email(email)
    if not user or not user_model.verify_password(user, password):
        return jsonify({"error": "Invalid email or password"}), 401

    token = create_access_token(identity=str(user["_id"]))
    return jsonify({
        "message": "Login successful",
        "token":   token,
        "user": {
            "name":            user["name"],
            "email":           user["email"],
            "disability_mode": user["disability_mode"],
            "progress":        user["progress"]
        }
    }), 200

# ── GET PROFILE (protected) ──────────────
@auth_bp.route("/profile", methods=["GET"])
@jwt_required()
def profile():
    user_id    = get_jwt_identity()
    user_model = get_user_model()
    user       = user_model.find_by_id(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({
        "name":            user["name"],
        "email":           user["email"],
        "disability_mode": user["disability_mode"],
        "progress":        user["progress"],
        "created_at":      str(user["created_at"])
    }), 200

# ── UPDATE MODE (protected) ──────────────
@auth_bp.route("/mode", methods=["PUT"])
@jwt_required()
def update_mode():
    user_id = get_jwt_identity()
    mode    = request.get_json().get("disability_mode")
    if mode not in ["visual", "hearing", "speech"]:
        return jsonify({"error": "Invalid mode"}), 400
    User(current_app.db).update_mode(user_id, mode)
    return jsonify({"message": f"Mode updated to {mode}"}), 200
