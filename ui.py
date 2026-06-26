from datetime import datetime

from exceptions import AppError
from models import Admin, Teacher, Student
from services import AuthService, ReportService, StudentService, UserService
from decorators import require_role, log_action


MENUS = {
    "admin": {
        "title": "ADMIN PANELI",
        "items": [
            ("1", "Yangi foydalanuvchi yaratish"),
            ("2", "Foydalanuvchilarni ko'rish"),
            ("3", "Foydalanuvchini o'chirish"),
            ("4", "Parolni tiklash"),
            ("5", "Tizim loglarini ko'rish"),
            ("6", "Barcha talabalar ro'yxati"),
            ("7", "Umumiy statistika"),
            ("0", "Chiqish"),
        ],
    },
    "teacher": {
        "title": "O'QITUVCHI PANELI",
        "items": [
            ("1", "Davomatni belgilash"),
            ("2", "Baho qo'yish"),
            ("3", "Talabalar ro'yxati"),
            ("4", "Talaba taraqqiyotini ko'rish"),
            ("5", "Davomat hisoboti"),
            ("6", "Baholar hisoboti"),
            ("0", "Chiqish"),
        ],
    },
    "student": {
        "title": "TALABA PANELI",
        "items": [
            ("1", "Mening baholarim"),
            ("2", "Mening davomatim"),
            ("3", "Akademik taraqqiyot"),
            ("4", "Umumiy statistika"),
            ("0", "Chiqish"),
        ],
    },
}


class UI:
    def __init__(self, storage):
        self.storage = storage
        self.auth_service = AuthService(storage)
        self.user_service = UserService(storage)
        self.student_service = StudentService(storage)
        self.report_service = ReportService(storage)
        self.current_user = None

    def start(self):
        while True:
            if not self.current_user:
                self.login_screen()
            else:
                self.main_menu()

    def _display_menu(self):
        role = self.current_user.get_role()
        menu = MENUS.get(role, {})
        print("\n" + "=" * 60)
        print(menu.get("title", "MENYU"))
        print("=" * 60)
        for key, label in menu.get("items", []):
            print(f"{key}. {label}")
        print("=" * 60)

    def login_screen(self):
        print("\n" + "=" * 60)
        print("TIZIMGA KIRISH")
        print("=" * 60)

        username = input("Foydalanuvchi nomi: ").strip()
        password = input("Parol: ").strip()

        try:
            user = self.auth_service.login(username, password)
            self.current_user = user
            print(f"\nXush kelibsiz, {user.full_name}!")
        except AppError:
            print("\nXatolik: Foydalanuvchi nomi yoki parol noto'g'ri!")
            input("\nDavom etish uchun Enter bosing...")

    def main_menu(self):
        self._display_menu()
        choice = input("\nTanlang: ").strip()
        role = self.current_user.get_role()

        if choice == "0":
            print(f"\nXayr, {self.current_user.full_name}!")
            self.auth_service.logout(self.current_user)
            self.current_user = None
            return

        if role == "admin":
            self.handle_admin_menu(choice)
        elif role == "teacher":
            self.handle_teacher_menu(choice)
        elif role == "student":
            self.handle_student_menu(choice)

        input("\nDavom etish uchun Enter bosing...")

    @require_role("admin")
    @log_action("Admin menyusi")
    def handle_admin_menu(self, choice):
        actions = {
            "1": self.create_user,
            "2": self.view_users,
            "3": self.delete_user,
            "4": self.reset_password,
            "5": self.view_logs,
            "6": self.view_all_students,
            "7": self.view_statistics,
        }
        action = actions.get(choice)
        if action:
            action()
        else:
            print("Noto'g'ri tanlov!")

    def create_user(self):
        print("\n" + "=" * 60)
        print("YANGI FOYDALANUVCHI YARATISH")
        print("=" * 60)

        print("\nRolni tanlang:")
        print("1. Admin")
        print("2. O'qituvchi")
        print("3. Talaba")

        role_map = {"1": "admin", "2": "teacher", "3": "student"}
        role_choice = input("Tanlov: ").strip()
        role = role_map.get(role_choice)

        if not role:
            print("Noto'g'ri tanlov!")
            return

        username = input("Foydalanuvchi nomi: ").strip()
        password = input("Parol: ").strip()
        full_name = input("To'liq ism: ").strip()
        subject = input("Fan nomi: ").strip() if role == "teacher" else ""
        student_id = input("Talaba ID: ").strip() if role == "student" else ""

        try:
            self.user_service.create_user(
                role=role,
                username=username,
                password=password,
                full_name=full_name,
                subject=subject,
                student_id=student_id,
            )
            print("\nFoydalanuvchi muvaffaqiyatli yaratildi")
        except AppError as e:
            print(f"\nXatolik: {e.message}")

    def view_users(self):
        print("\n" + "=" * 60)
        print("FOYDALANUVCHILAR RO'YXATI")
        print("=" * 60)

        for user in self.user_service.list_users():
            print(f"\nFoydalanuvchi: {user['username']}")
            print(f"To'liq ism: {user['full_name']}")
            print(f"Rol: {user['role']}")
            print("-" * 60)

    def delete_user(self):
        print("\n" + "=" * 60)
        print("FOYDALANUVCHINI O'CHIRISH")
        print("=" * 60)

        username = input("O'chiriladigan foydalanuvchi nomi: ").strip()
        confirm = input(f"'{username}' ni o'chirishni tasdiqlaysizmi? (ha/yo'q): ").strip().lower()

        if confirm != "ha":
            print("Bekor qilindi")
            return

        try:
            self.user_service.delete_user(username)
            print("\nFoydalanuvchi muvaffaqiyatli o'chirildi")
        except AppError as e:
            print(f"\nXatolik: {e.message}")

    def reset_password(self):
        print("\n" + "=" * 60)
        print("PAROLNI TIKLASH")
        print("=" * 60)

        username = input("Foydalanuvchi nomi: ").strip()
        new_password = input("Yangi parol: ").strip()

        try:
            self.user_service.reset_password(username, new_password)
            print("\nParol muvaffaqiyatli tiklandi")
        except AppError as e:
            print(f"\nXatolik: {e.message}")

    def view_logs(self):
        print("\n" + "=" * 60)
        print("TIZIM LOGLARI (Oxirgi 20 ta)")
        print("=" * 60)

        logs = self.user_service.get_logs(20)
        if logs:
            for log in logs:
                print(log.strip())
        else:
            print("Loglar topilmadi")

    def view_all_students(self):
        print("\n" + "=" * 60)
        print("BARCHA TALABALAR")
        print("=" * 60)

        students = self.student_service.list_students()
        if not students:
            print("Talabalar topilmadi")
            return

        for student in students:
            print(f"\nTalaba ID: {student['student_id']}")
            print(f"Ism: {student['full_name']}")
            print(f"O'rtacha baho: {student['average_grade']}")
            print(f"Davomat: {student['attendance_percentage']}%")
            print(f"Holat: {'XAVFDA ⚠️' if student['is_at_risk'] else 'YAXSHI ✓'}")
            print("-" * 60)

    def view_statistics(self):
        print("\n" + "=" * 60)
        print("UMUMIY STATISTIKA")
        print("=" * 60)

        stats = self.student_service.get_statistics()
        if stats["total_students"] == 0:
            print("Ma'lumotlar topilmadi")
            return

        print(f"\nJami talabalar: {stats['total_students']}")
        print(f"O'rtacha baho: {stats['average_grade']}")
        print(f"O'rtacha davomat: {stats['average_attendance']}%")
        print(f"Xavfdagi talabalar: {stats['at_risk_count']}")

        print("\nHisobotni faylga saqlashni xohlaysizmi? (ha/yo'q): ", end="")
        if input().strip().lower() == "ha":
            try:
                filename = self.report_service.generate_report("full", self.current_user.username)
                print(f"Hisobot saqlandi: {filename}")
            except AppError as e:
                print(f"Xatolik: {e.message}")

    @require_role("teacher")
    @log_action("O'qituvchi menyusi")
    def handle_teacher_menu(self, choice):
        actions = {
            "1": self.mark_attendance,
            "2": self.add_grade,
            "3": self.view_all_students,
            "4": self.view_student_progress,
            "5": self.attendance_report,
            "6": self.grades_report,
        }
        action = actions.get(choice)
        if action:
            action()
        else:
            print("Noto'g'ri tanlov!")

    def mark_attendance(self):
        print("\n" + "=" * 60)
        print("DAVOMATNI BELGILASH")
        print("=" * 60)

        student_id = input("Talaba ID: ").strip()
        print("1. Keldi  2. Kelmadi  3. Sababli")
        status_map = {"1": "keldi", "2": "kelmadi", "3": "sababli"}
        status = status_map.get(input("Holat: ").strip())

        if not status:
            print("Noto'g'ri tanlov!")
            return

        try:
            student = self.student_service.mark_attendance(
                self.current_user, student_id, status
            )
            print(f"\nDavomat belgilandi: {student['full_name']} — {status}")
        except AppError as e:
            print(f"\nXatolik: {e.message}")

    def add_grade(self):
        print("\n" + "=" * 60)
        print("BAHO QO'SHISH")
        print("=" * 60)

        student_id = input("Talaba ID: ").strip()
        subject = input("Fan nomi: ").strip()

        try:
            grade = float(input("Baho (0-100): ").strip())
            student = self.student_service.add_grade(
                self.current_user, student_id, subject, grade
            )
            print(f"\nBaho qo'shildi: {student['full_name']} — {grade}")
        except ValueError:
            print("Xatolik: Noto'g'ri baho formati!")
        except AppError as e:
            print(f"\nXatolik: {e.message}")

    def view_student_progress(self):
        print("\n" + "=" * 60)
        print("TALABA TARAQQIYOTI")
        print("=" * 60)

        student_id = input("Talaba ID: ").strip()

        try:
            student = self.student_service.get_student(student_id)
            print(f"\nTalaba: {student['full_name']}")
            print(f"Student ID: {student['student_id']}")
            print(f"O'rtacha baho: {student['average_grade']}")
            print(f"Davomat foizi: {student['attendance_percentage']}%")
            print(
                f"Akademik holat: {'XAVFDA ⚠️' if student['is_at_risk'] else 'YAXSHI ✓'}"
            )

            print("\nBaholar tarixi:")
            for grade in student["grades"][-10:]:
                print(f"  {grade['date']} - {grade['subject']}: {grade['grade']}")

            print("\nDavomat tarixi (oxirgi 10 ta):")
            for att in student["attendance"][-10:]:
                print(f"  {att['date']}: {att['status']}")
        except AppError as e:
            print(f"\nXatolik: {e.message}")

    def attendance_report(self):
        print("\n" + "=" * 60)
        print("DAVOMAT HISOBOTI")
        print("=" * 60)

        for row in self.student_service.get_attendance_report():
            print(f"{row['full_name']}: {row['attendance_percentage']}%")

    def grades_report(self):
        print("\n" + "=" * 60)
        print("BAHOLAR HISOBOTI")
        print("=" * 60)

        for row in self.student_service.get_grades_report():
            print(f"{row['full_name']}: {row['average_grade']}")

    @require_role("student")
    @log_action("Talaba menyusi")
    def handle_student_menu(self, choice):
        actions = {
            "1": self.view_my_grades,
            "2": self.view_my_attendance,
            "3": self.view_my_progress,
            "4": self.view_my_statistics,
        }
        action = actions.get(choice)
        if action:
            action()
        else:
            print("Noto'g'ri tanlov!")

    def view_my_grades(self):
        print("\n" + "=" * 60)
        print("MENING BAHOLARIM")
        print("=" * 60)

        profile = self.student_service.get_my_profile(self.current_user)
        grades = profile.get("grades", [])

        if not grades:
            print("Baholar topilmadi")
            return

        for grade in grades:
            print(f"{grade['date']} - {grade['subject']}: {grade['grade']}")

        print(f"\nO'rtacha baho: {profile['average_grade']}")

    def view_my_attendance(self):
        print("\n" + "=" * 60)
        print("MENING DAVOMATIM")
        print("=" * 60)

        profile = self.student_service.get_my_profile(self.current_user)
        attendance = profile.get("attendance", [])

        if not attendance:
            print("Davomat ma'lumotlari topilmadi")
            return

        for att in attendance:
            print(f"{att['date']}: {att['status']}")

        print(f"\nDavomat foizi: {profile['attendance_percentage']}%")

    def view_my_progress(self):
        print("\n" + "=" * 60)
        print("AKADEMIK TARAQQIYOT")
        print("=" * 60)

        profile = self.student_service.get_my_profile(self.current_user)
        print(f"O'rtacha baho: {profile['average_grade']}")
        print(f"Davomat foizi: {profile['attendance_percentage']}%")

        if profile["is_at_risk"]:
            print("\n⚠️  OGOHLANTIRISH: Siz akademik xavf ostida!")
            print("Iltimos, o'qituvchi bilan maslahatlashing.")
        else:
            print("\n✓ Yaxshi taraqqiyot! Davom eting!")

    def view_my_statistics(self):
        print("\n" + "=" * 60)
        print("UMUMIY STATISTIKA")
        print("=" * 60)

        profile = self.student_service.get_my_profile(self.current_user)
        grades = profile.get("grades", [])

        print(f"Jami baholar: {len(grades)}")
        print(f"Jami davomat yozuvlari: {len(profile.get('attendance', []))}")
        print(f"O'rtacha baho: {profile['average_grade']}")
        print(f"Davomat foizi: {profile['attendance_percentage']}%")

        if grades:
            grades_only = [g["grade"] for g in grades]
            print(f"Eng yuqori baho: {max(grades_only)}")
            print(f"Eng past baho: {min(grades_only)}")
