from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

class User:
    def __init__(self, db):
        self.collection = db["users"]

    def create(self, name, email, password, disability_mode="visual"):
        if self.collection.find_one({"email": email}):
            return None, "Email already registered"
        user = {
            "name":            name,
            "email":           email,
            "password":        generate_password_hash(password),
            "disability_mode": disability_mode,
            "created_at":      datetime.utcnow(),
            "progress": {
                "lessons_completed": 0,
                "learning_time_mins": 0,
                "accuracy_score":    0,
                "streak_days":       0,
                "courses": {}
            }
        }
        result = self.collection.insert_one(user)
        user["_id"] = str(result.inserted_id)
        return user, None

    def find_by_email(self, email):
        return self.collection.find_one({"email": email})

    def verify_password(self, user, password):
        return check_password_hash(user["password"], password)

    def find_by_id(self, user_id):
        from bson import ObjectId
        return self.collection.find_one({"_id": ObjectId(user_id)})

    def update_mode(self, user_id, mode):
        from bson import ObjectId
        self.collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"disability_mode": mode}}
        )

    def update_progress(self, user_id, progress_data):
        from bson import ObjectId
        self.collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"progress": progress_data}}
        )
