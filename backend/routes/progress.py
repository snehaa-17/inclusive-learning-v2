from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import User

progress_bp = Blueprint("progress", __name__)

# ── GET PROGRESS ─────────────────────────
@progress_bp.route("/", methods=["GET"])
@jwt_required()
def get_progress():
    user_id = get_jwt_identity()
    user    = User(current_app.db).find_by_id(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify(user["progress"]), 200

# ── UPDATE PROGRESS ───────────────────────
@progress_bp.route("/update", methods=["POST"])
@jwt_required()
def update_progress():
    user_id = get_jwt_identity()
    data    = request.get_json()
    user_model = User(current_app.db)
    user       = user_model.find_by_id(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    progress = user["progress"]
    # Merge incoming data with existing progress
    for key, val in data.items():
        if key == "courses":
            progress["courses"].update(val)
        else:
            progress[key] = val

    user_model.update_progress(user_id, progress)
    return jsonify({"message": "Progress updated", "progress": progress}), 200

# ── LOG LESSON COMPLETION ─────────────────
@progress_bp.route("/lesson-complete", methods=["POST"])
@jwt_required()
def lesson_complete():
    user_id    = get_jwt_identity()
    data       = request.get_json()
    course     = data.get("course", "unknown")
    time_spent = data.get("time_mins", 0)
    score      = data.get("score", 0)

    user_model = User(current_app.db)
    user       = user_model.find_by_id(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    progress = user["progress"]
    progress["lessons_completed"]  += 1
    progress["learning_time_mins"] += time_spent
    # Running average for accuracy
    prev = progress["accuracy_score"]
    n    = progress["lessons_completed"]
    progress["accuracy_score"] = round(((prev * (n - 1)) + score) / n, 1)
    progress["streak_days"]    = progress.get("streak_days", 0) + 1
    progress["courses"][course] = progress["courses"].get(course, 0) + 1

    user_model.update_progress(user_id, progress)
    return jsonify({"message": "Lesson logged!", "progress": progress}), 200
