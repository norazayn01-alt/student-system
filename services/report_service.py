import os
from datetime import datetime

from exceptions import ValidationError


class ReportService:
    def __init__(self, storage):
        self.storage = storage

    def generate_report(self, report_type: str = "full", actor_username: str = "Admin") -> str:
        if report_type != "full":
            raise ValidationError("Hozircha faqat 'full' hisobot qo'llab-quvvatlanadi")

        current_dir = os.path.dirname(os.path.abspath(self.storage.data_file))
        filename = os.path.join(
            current_dir, f"hisobot_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt"
        )
        students = self.storage.get_all_students()

        with open(filename, "w", encoding="utf-8") as f:
            f.write("=" * 70 + "\n")
            f.write("TALABALAR TARAQQIYOTI VA DAVOMATI HISOBOTI\n")
            f.write(f"Sana: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
            f.write("=" * 70 + "\n\n")

            for student in students:
                f.write(f"Talaba: {student.full_name} ({student.student_id})\n")
                f.write(f"O'rtacha baho: {student.calculate_average()}\n")
                f.write(f"Davomat foizi: {student.calculate_attendance_percentage()}%\n")
                f.write(
                    f"Akademik holat: {'XAVFDA' if student.is_at_risk() else 'YAXSHI'}\n"
                )
                f.write("-" * 70 + "\n")

            f.write("\n" + "=" * 70 + "\n")
            f.write(f"Jami talabalar: {len(students)}\n")
            if students:
                avg_grade = sum(s.calculate_average() for s in students) / len(students)
                avg_attendance = sum(
                    s.calculate_attendance_percentage() for s in students
                ) / len(students)
                at_risk = sum(1 for s in students if s.is_at_risk())

                f.write(f"O'rtacha baho: {round(avg_grade, 2)}\n")
                f.write(f"O'rtacha davomat: {round(avg_attendance, 2)}%\n")
                f.write(f"Xavfdagi talabalar: {at_risk}\n")
            f.write("=" * 70 + "\n")

        self.storage.log_action(actor_username, f"Hisobot yaratildi: {os.path.basename(filename)}")
        return filename
