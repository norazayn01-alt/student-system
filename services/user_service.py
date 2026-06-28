from models import Admin, Teacher, Student, User
from exceptions import DuplicateError, NotFoundError, ValidationError


class UserService:
    ROLES = {"admin": Admin, "teacher": Teacher, "student": Student}

    def __init__(self, storage):
        self.storage = storage

    def _generate_user_id(self) -> str:
        existing_ids = []
        for user in self.storage.users.values():
            raw_id = user.user_id.replace("user_", "").replace("admin", "0")
            if raw_id.isdigit():
                existing_ids.append(int(raw_id))
        next_id = max(existing_ids, default=0) + 1
        return f"user_{next_id}"

    def list_users(self) -> list[dict]:
        return [user.to_public_dict() for user in self.storage.users.values()]

    def create_user(
        self,
        role: str,
        username: str,
        password: str,
        full_name: str,
        subject: str = "",
        student_id: str = "",
        class_group: str = "9-A",
    ) -> dict:
        if role not in self.ROLES:
            raise ValidationError("Noto'g'ri rol tanlandi")

        if not username or not password or not full_name:
            raise ValidationError("Barcha maydonlarni to'ldiring")

        if self.storage.get_user(username):
            raise DuplicateError("Bu foydalanuvchi nomi band")

        if role == "student":
            if not student_id:
                raise ValidationError("Talaba ID kiritilishi shart")
            if self.storage.get_student_by_id(student_id):
                raise DuplicateError("Bu talaba ID allaqachon mavjud")

        user_id = self._generate_user_id()

        if role == "admin":
            user = Admin(user_id, username, password, full_name)
        elif role == "teacher":
            user = Teacher(user_id, username, password, full_name, subject)
        else:
            user = Student(user_id, username, password, full_name, student_id, class_group=class_group)

        self.storage.add_user(user)
        self.storage.log_action("Admin", f"Yangi foydalanuvchi yaratildi: {username}")
        return user.to_public_dict()

    def delete_user(self, username: str) -> None:
        user = self.storage.get_user(username)
        if not user:
            raise NotFoundError("Foydalanuvchi topilmadi")

        if user.get_role() == "admin":
            admin_count = sum(1 for u in self.storage.users.values() if u.get_role() == "admin")
            if admin_count <= 1:
                raise ValidationError("Oxirgi adminni o'chirish mumkin emas")

        self.storage.remove_user(username)
        self.storage.log_action("Admin", f"Foydalanuvchi o'chirildi: {username}")

    def reset_password(self, username: str, new_password: str) -> None:
        if not new_password:
            raise ValidationError("Parol bo'sh bo'lmasligi kerak")

        user = self.storage.get_user(username)
        if not user:
            raise NotFoundError("Foydalanuvchi topilmadi")

        self.storage.update_password(username, new_password)
        self.storage.log_action("Admin", f"Parol tiklandi: {username}")

    def get_logs(self, limit: int = 20) -> list[str]:
        return self.storage.get_logs(limit)
