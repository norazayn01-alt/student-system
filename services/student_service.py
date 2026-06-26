from datetime import datetime
from typing import Optional

from models import Student, User
from exceptions import AuthorizationError, NotFoundError, ValidationError


class StudentService:
    VALID_STATUSES = Student.VALID_STATUSES

    def __init__(self, storage):
        self.storage = storage

    def _require_teacher_or_admin(self, user: User) -> None:
        if user.get_role() not in {"teacher", "admin"}:
            raise AuthorizationError()

    def _require_student(self, user: User) -> Student:
        if not isinstance(user, Student):
            raise AuthorizationError("Bu funksiya faqat talabalar uchun")
        return user

    def list_students(self) -> list[dict]:
        return [student.to_public_dict() for student in self.storage.get_all_students()]

    def get_student(self, student_id: str) -> dict:
        student = self.storage.get_student_by_id(student_id)
        if not student:
            raise NotFoundError("Talaba topilmadi")
        return student.to_public_dict()

    def mark_attendance(self, actor: User, student_id: str, status: str, date: Optional[str] = None) -> dict:
        self._require_teacher_or_admin(actor)

        if status not in self.VALID_STATUSES:
            raise ValidationError("Noto'g'ri davomat holati")

        student = self.storage.get_student_by_id(student_id)
        if not student:
            raise NotFoundError("Talaba topilmadi")

        attendance_date = date or datetime.now().strftime("%Y-%m-%d")
        student.add_attendance(attendance_date, status)
        self.storage.save_data()
        self.storage.log_action(actor.username, f"Davomat belgilandi: {student_id} - {status}")
        return student.to_public_dict()

    def add_grade(
        self,
        actor: User,
        student_id: str,
        subject: str,
        grade: float,
        date: Optional[str] = None,
    ) -> dict:
        self._require_teacher_or_admin(actor)

        if not subject:
            raise ValidationError("Fan nomi kiritilishi shart")

        if grade < 0 or grade > 100:
            raise ValidationError("Baho 0 dan 100 gacha bo'lishi kerak")

        student = self.storage.get_student_by_id(student_id)
        if not student:
            raise NotFoundError("Talaba topilmadi")

        grade_date = date or datetime.now().strftime("%Y-%m-%d")
        student.add_grade(subject, grade, grade_date)
        self.storage.save_data()
        self.storage.log_action(actor.username, f"Baho qo'shildi: {student_id} - {grade}")
        return student.to_public_dict()

    def get_statistics(self) -> dict:
        students = self.storage.get_all_students()
        if not students:
            return {
                "total_students": 0,
                "average_grade": 0.0,
                "average_attendance": 0.0,
                "at_risk_count": 0,
            }

        total = len(students)
        return {
            "total_students": total,
            "average_grade": round(sum(s.calculate_average() for s in students) / total, 2),
            "average_attendance": round(
                sum(s.calculate_attendance_percentage() for s in students) / total, 2
            ),
            "at_risk_count": sum(1 for s in students if s.is_at_risk()),
        }

    def get_attendance_report(self) -> list[dict]:
        return [
            {
                "student_id": s.student_id,
                "full_name": s.full_name,
                "attendance_percentage": s.calculate_attendance_percentage(),
            }
            for s in self.storage.get_all_students()
        ]

    def get_grades_report(self) -> list[dict]:
        return [
            {
                "student_id": s.student_id,
                "full_name": s.full_name,
                "average_grade": s.calculate_average(),
            }
            for s in self.storage.get_all_students()
        ]

    def get_my_profile(self, user: User) -> dict:
        student = self._require_student(user)
        return student.to_public_dict()
