from abc import ABC, abstractmethod
from datetime import datetime
from typing import Optional


class User(ABC):
    def __init__(
        self,
        user_id: str,
        username: str,
        password: str,
        full_name: str,
        created_at: Optional[str] = None,
    ):
        self._user_id = user_id
        self._username = username
        self._password = password
        self._full_name = full_name
        self._created_at = created_at or datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    @property
    def user_id(self) -> str:
        return self._user_id

    @property
    def username(self) -> str:
        return self._username

    @property
    def password(self) -> str:
        return self._password

    @property
    def full_name(self) -> str:
        return self._full_name

    @property
    def created_at(self) -> str:
        return self._created_at

    def set_password(self, password: str) -> None:
        self._password = password

    @abstractmethod
    def get_role(self) -> str:
        pass

    def to_dict(self) -> dict:
        return {
            "user_id": self._user_id,
            "username": self._username,
            "password": self._password,
            "full_name": self._full_name,
            "role": self.get_role(),
            "created_at": self._created_at,
        }

    def to_public_dict(self) -> dict:
        data = self.to_dict()
        data.pop("password", None)
        return data


class Admin(User):
    def get_role(self) -> str:
        return "admin"


class Teacher(User):
    def __init__(
        self,
        user_id: str,
        username: str,
        password: str,
        full_name: str,
        subject: str = "",
        created_at: Optional[str] = None,
    ):
        super().__init__(user_id, username, password, full_name, created_at)
        self._subject = subject

    @property
    def subject(self) -> str:
        return self._subject

    def get_role(self) -> str:
        return "teacher"

    def to_dict(self) -> dict:
        data = super().to_dict()
        data["subject"] = self._subject
        return data

    def to_public_dict(self) -> dict:
        data = super().to_public_dict()
        data["subject"] = self._subject
        return data


class Student(User):
    VALID_STATUSES = {"keldi", "kelmadi", "sababli"}

    def __init__(
        self,
        user_id: str,
        username: str,
        password: str,
        full_name: str,
        student_id: str = "",
        created_at: Optional[str] = None,
        class_group: str = "9-A",
    ):
        super().__init__(user_id, username, password, full_name, created_at)
        self._student_id = student_id
        self._class_group = class_group
        self._grades: list = []
        self._attendance: list = []

    @property
    def student_id(self) -> str:
        return self._student_id

    @property
    def class_group(self) -> str:
        return self._class_group

    @property
    def grades(self) -> list:
        return self._grades

    @property
    def attendance(self) -> list:
        return self._attendance

    def get_role(self) -> str:
        return "student"

    def set_grades(self, grades: list) -> None:
        self._grades = grades

    def set_attendance(self, attendance: list) -> None:
        self._attendance = attendance

    def add_grade(self, subject: str, grade: float, date: str) -> None:
        self._grades.append({"subject": subject, "grade": grade, "date": date})

    def add_attendance(self, date: str, status: str) -> None:
        self._attendance.append({"date": date, "status": status})

    def calculate_average(self) -> float:
        if not self._grades:
            return 0.0
        total = sum(g["grade"] for g in self._grades)
        return round(total / len(self._grades), 2)

    def calculate_attendance_percentage(self) -> float:
        if not self._attendance:
            return 0.0
        present = sum(1 for a in self._attendance if a["status"] == "keldi")
        return round((present / len(self._attendance)) * 100, 2)

    def is_at_risk(self) -> bool:
        if not self._grades and not self._attendance:
            return True
        return self.calculate_average() < 60 or self.calculate_attendance_percentage() < 70

    def to_dict(self) -> dict:
        data = super().to_dict()
        data["student_id"] = self._student_id
        data["class_group"] = self._class_group
        data["grades"] = self._grades
        data["attendance"] = self._attendance
        return data

    def to_public_dict(self) -> dict:
        data = super().to_public_dict()
        data.update(
            {
                "student_id": self._student_id,
                "class_group": self._class_group,
                "grades": self._grades,
                "attendance": self._attendance,
                "average_grade": self.calculate_average(),
                "attendance_percentage": self.calculate_attendance_percentage(),
                "is_at_risk": self.is_at_risk(),
            }
        )
        return data
