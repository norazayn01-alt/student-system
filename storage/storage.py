import json
import os
from datetime import datetime
from typing import Optional

from models import Admin, Teacher, Student, User
from utils.security import hash_password, is_hashed


class Storage:
    def __init__(self, data_file: Optional[str] = None):
        current_dir = os.path.dirname(os.path.abspath(__file__))
        self.data_file = data_file or os.path.join(current_dir, "data.json")
        self.users: dict[str, User] = {}
        self.logs: list[str] = []
        self.load_data()
        self.create_default_admin()

    def create_default_admin(self) -> None:
        if not any(u.get_role() == "admin" for u in self.users.values()):
            admin = Admin("admin1", "admin", "admin123", "Tizim Administratori")
            self._hash_password_if_needed(admin)
            self.users[admin.username] = admin
            self.save_data()
            self.log_action("Tizim", "Boshlang'ich admin yaratildi", persist=False)

    def _hash_password_if_needed(self, user: User) -> None:
        if not is_hashed(user.password):
            user.set_password(hash_password(user.password))

    def _build_user_from_data(self, user_data: dict) -> Optional[User]:
        role = user_data.get("role")
        created_at = user_data.get("created_at")

        if role == "admin":
            return Admin(
                user_data["user_id"],
                user_data["username"],
                user_data["password"],
                user_data["full_name"],
                created_at,
            )

        if role == "teacher":
            return Teacher(
                user_data["user_id"],
                user_data["username"],
                user_data["password"],
                user_data["full_name"],
                user_data.get("subject", ""),
                created_at,
            )

        if role == "student":
            student = Student(
                user_data["user_id"],
                user_data["username"],
                user_data["password"],
                user_data["full_name"],
                user_data.get("student_id", ""),
                created_at,
                user_data.get("class_group", "9-A"),
            )
            student.set_grades(user_data.get("grades", []))
            student.set_attendance(user_data.get("attendance", []))
            return student

        return None

    def load_data(self) -> None:
        try:
            if not os.path.exists(self.data_file):
                return

            with open(self.data_file, "r", encoding="utf-8") as f:
                data = json.load(f)

            if not isinstance(data, dict):
                print("Ogohlantirish: data.json fayli noto'g'ri formatda.")
                return

            users_data = data.get("users", {})
            if not isinstance(users_data, dict):
                print("Ogohlantirish: Foydalanuvchilar ma'lumoti noto'g'ri formatda.")
                return

            for username, user_data in users_data.items():
                user = self._build_user_from_data(user_data)
                if user:
                    self.users[username] = user

            self.logs = data.get("logs", [])
        except Exception as e:
            print(f"Xatolik: Fayldan yuklashda muammo - {str(e)}")

    def save_data(self) -> bool:
        try:
            data = {
                "users": {},
                "logs": self.logs,
                "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            }

            for username, user in self.users.items():
                if not is_hashed(user.password):
                    self._hash_password_if_needed(user)
                data["users"][username] = user.to_dict()

            with open(self.data_file, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            return True
        except Exception as e:
            print(f"Xatolik: Faylga saqlashda muammo - {str(e)}")
            return False

    def save_users(self) -> bool:
        return self.save_data()

    def log_action(self, user: str, action: str, persist: bool = True) -> None:
        try:
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            log_entry = f"[{timestamp}] {user}: {action}"
            self.logs.append(log_entry)

            if len(self.logs) > 1000:
                self.logs = self.logs[-1000:]

            if persist:
                self.save_data()
        except Exception as e:
            print(f"Log yozishda xatolik: {str(e)}")

    def get_logs(self, limit: int = 20) -> list[str]:
        try:
            return self.logs[-limit:] if self.logs else []
        except Exception as e:
            print(f"Loglarni o'qishda xatolik: {str(e)}")
            return []

    def get_user(self, username: str) -> Optional[User]:
        return self.users.get(username)

    def add_user(self, user: User) -> None:
        self._hash_password_if_needed(user)
        self.users[user.username] = user
        self.save_data()

    def remove_user(self, username: str) -> None:
        self.users.pop(username, None)
        self.save_data()

    def update_password(self, username: str, new_password: str) -> None:
        user = self.users[username]
        user.set_password(hash_password(new_password))
        self.save_data()

    def get_all_students(self) -> list[Student]:
        return [u for u in self.users.values() if isinstance(u, Student)]

    def get_student_by_id(self, student_id: str) -> Optional[Student]:
        for user in self.users.values():
            if isinstance(user, Student) and user.student_id == student_id:
                return user
        return None

    # Eski CLI API bilan moslik
    def authenticate(self, username: str, password: str) -> Optional[User]:
        from utils.security import verify_password, hash_password, is_hashed

        user = self.get_user(username)
        if not user or not verify_password(password, user.password):
            return None

        if not is_hashed(user.password):
            user.set_password(hash_password(password))
            self.save_data()

        self.log_action(username, "Tizimga kirdi")
        return user

    def create_user(self, user: User) -> tuple[bool, str]:
        from exceptions import AppError

        if user.username in self.users:
            return False, "Bu foydalanuvchi nomi band"

        if isinstance(user, Student) and user.student_id:
            if self.get_student_by_id(user.student_id):
                return False, "Bu talaba ID allaqachon mavjud"

        self.add_user(user)
        self.log_action("Admin", f"Yangi foydalanuvchi yaratildi: {user.username}")
        return True, "Foydalanuvchi muvaffaqiyatli yaratildi"

    def delete_user(self, username: str) -> tuple[bool, str]:
        from exceptions import AppError
        from services.user_service import UserService

        try:
            UserService(self).delete_user(username)
            return True, "Foydalanuvchi muvaffaqiyatli o'chirildi"
        except AppError as e:
            return False, e.message

    def reset_password(self, username: str, new_password: str) -> tuple[bool, str]:
        from exceptions import AppError
        from services.user_service import UserService

        try:
            UserService(self).reset_password(username, new_password)
            return True, "Parol muvaffaqiyatli tiklandi"
        except AppError as e:
            return False, e.message

    def generate_report(self, report_type: str = "full") -> tuple[bool, str]:
        from exceptions import AppError
        from services.report_service import ReportService

        try:
            filename = ReportService(self).generate_report(report_type)
            return True, filename
        except AppError as e:
            return False, e.message
