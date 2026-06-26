"""Backend funksiyalarini tekshirish skripti."""
import json
import os
import shutil
import tempfile
import unittest
from unittest.mock import patch

from models import Admin, Teacher, Student
from storage import Storage
from services import AuthService, UserService, StudentService, ReportService
from decorators import require_role, log_action, validate_input
from utils.security import verify_password
from exceptions import AuthenticationError, DuplicateError, NotFoundError


class TestStudentModel(unittest.TestCase):
    def setUp(self):
        self.student = Student("u1", "test_stu", "pass", "Test Student", "ST001")

    def test_add_grade_and_average(self):
        self.student.add_grade("Math", 80, "2026-01-01")
        self.student.add_grade("Physics", 90, "2026-01-02")
        self.assertEqual(self.student.calculate_average(), 85.0)

    def test_empty_grades_average(self):
        self.assertEqual(self.student.calculate_average(), 0.0)

    def test_add_attendance_and_percentage(self):
        self.student.add_attendance("2026-01-01", "keldi")
        self.student.add_attendance("2026-01-02", "kelmadi")
        self.student.add_attendance("2026-01-03", "keldi")
        self.assertEqual(self.student.calculate_attendance_percentage(), 66.67)

    def test_is_at_risk_empty_data(self):
        self.assertTrue(self.student.is_at_risk())

    def test_is_at_risk_low_grade(self):
        self.student.add_grade("Math", 50, "2026-01-01")
        self.assertTrue(self.student.is_at_risk())

    def test_is_not_at_risk(self):
        self.student.add_grade("Math", 90, "2026-01-01")
        self.student.add_attendance("2026-01-01", "keldi")
        self.assertFalse(self.student.is_at_risk())

    def test_to_public_dict_hides_password(self):
        data = self.student.to_public_dict()
        self.assertNotIn("password", data)
        self.assertIn("student_id", data)


class TestStorage(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.mkdtemp()
        self.data_file = os.path.join(self.tmp_dir, "data.json")
        with open(self.data_file, "w", encoding="utf-8") as f:
            json.dump({"users": {}, "logs": []}, f)

        patcher = patch.object(Storage, "__init__", lambda self, data_file=None: None)
        patcher.start()
        self.addCleanup(patcher.stop)

        self.storage = Storage()
        self.storage.data_file = self.data_file
        self.storage.users = {}
        self.storage.logs = []
        self.storage.load_data()
        self.storage.create_default_admin()

    def tearDown(self):
        shutil.rmtree(self.tmp_dir, ignore_errors=True)

    def test_authenticate_success(self):
        user = self.storage.authenticate("admin", "admin123")
        self.assertIsNotNone(user)
        self.assertTrue(verify_password("admin123", self.storage.users["admin"].password))

    def test_create_and_delete_user(self):
        student = Student("u2", "del_stu", "pass", "Del Student", "ST003")
        ok, _ = self.storage.create_user(student)
        self.assertTrue(ok)
        ok, _ = self.storage.delete_user("del_stu")
        self.assertTrue(ok)

    def test_duplicate_student_id(self):
        self.storage.create_user(Student("u2", "s1", "p", "S1", "DUP001"))
        with self.assertRaises(DuplicateError):
            UserService(self.storage).create_user(
                "student", "s2", "p", "S2", student_id="DUP001"
            )

    def test_persistence(self):
        student = Student("u2", "persist", "pass", "Persist Stu", "P001")
        student.add_grade("Math", 95, "2026-01-01")
        self.storage.create_user(student)

        storage2 = Storage()
        storage2.data_file = self.data_file
        storage2.users = {}
        storage2.logs = []
        storage2.load_data()

        loaded = storage2.users.get("persist")
        self.assertIsNotNone(loaded)
        self.assertEqual(loaded.calculate_average(), 95.0)
        self.assertEqual(loaded.created_at, student.created_at)

    def test_generate_report(self):
        self.storage.create_user(Student("u2", "rep_stu", "p", "Report Stu", "R001"))
        ok, result = self.storage.generate_report("full")
        self.assertTrue(ok)
        self.assertTrue(os.path.exists(result))
        os.remove(result)


class TestServices(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.mkdtemp()
        self.data_file = os.path.join(self.tmp_dir, "data.json")
        with open(self.data_file, "w", encoding="utf-8") as f:
            json.dump({"users": {}, "logs": []}, f)

        patcher = patch.object(Storage, "__init__", lambda self, data_file=None: None)
        patcher.start()
        self.addCleanup(patcher.stop)

        self.storage = Storage()
        self.storage.data_file = self.data_file
        self.storage.users = {}
        self.storage.logs = []
        self.storage.load_data()
        self.storage.create_default_admin()

        self.auth = AuthService(self.storage)
        self.users = UserService(self.storage)
        self.students = StudentService(self.storage)
        self.reports = ReportService(self.storage)

    def tearDown(self):
        shutil.rmtree(self.tmp_dir, ignore_errors=True)

    def test_auth_login_fail(self):
        with self.assertRaises(AuthenticationError):
            self.auth.login("admin", "wrong")

    def test_student_workflow(self):
        self.users.create_user("student", "stu1", "pass", "Student One", student_id="S100")
        teacher = self.storage.authenticate("admin", "admin123")

        result = self.students.add_grade(teacher, "S100", "Math", 85)
        self.assertEqual(result["average_grade"], 85)

        result = self.students.mark_attendance(teacher, "S100", "keldi")
        self.assertEqual(result["attendance_percentage"], 100.0)

    def test_statistics(self):
        self.users.create_user("student", "stu1", "pass", "S1", student_id="S1")
        stats = self.students.get_statistics()
        self.assertEqual(stats["total_students"], 1)


class TestDecorators(unittest.TestCase):
    class DummyUI:
        def __init__(self, role=None):
            self.current_user = Admin("1", "admin", "p", "A") if role == "admin" else None
            self.storage = type("S", (), {"log_action": lambda *a, **k: None})()

        @require_role("admin")
        def admin_only(self):
            return "ok"

    def test_require_role(self):
        self.assertEqual(self.DummyUI(role="admin").admin_only(), "ok")
        self.assertIsNone(self.DummyUI(role=None).admin_only())


class TestAPI(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.mkdtemp()
        self.data_file = os.path.join(self.tmp_dir, "data.json")
        with open(self.data_file, "w", encoding="utf-8") as f:
            json.dump({"users": {}, "logs": []}, f)

        patcher = patch("api.main.storage")
        self.mock_storage = patcher.start()
        self.addCleanup(patcher.stop)

        real_storage = Storage()
        real_storage.data_file = self.data_file
        real_storage.users = {}
        real_storage.logs = []
        real_storage.load_data()
        real_storage.create_default_admin()
        self.mock_storage.return_value = real_storage
        self.mock_storage.users = real_storage.users
        self.mock_storage.get_user = real_storage.get_user
        self.mock_storage.get_all_students = real_storage.get_all_students
        self.mock_storage.get_student_by_id = real_storage.get_student_by_id
        self.mock_storage.log_action = real_storage.log_action
        self.mock_storage.save_data = real_storage.save_data
        self.mock_storage.add_user = real_storage.add_user
        self.mock_storage.remove_user = real_storage.remove_user
        self.mock_storage.update_password = real_storage.update_password
        self.mock_storage.data_file = self.data_file

        from fastapi.testclient import TestClient
        import api.main as api_module

        api_module.storage = real_storage
        api_module.auth_service = AuthService(real_storage)
        api_module.user_service = UserService(real_storage)
        api_module.student_service = StudentService(real_storage)
        api_module.report_service = ReportService(real_storage)

        self.client = TestClient(api_module.app)

    def tearDown(self):
        shutil.rmtree(self.tmp_dir, ignore_errors=True)

    def test_health(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "ok")

    def test_login_and_me(self):
        res = self.client.post("/api/auth/login", json={"username": "admin", "password": "admin123"})
        self.assertEqual(res.status_code, 200)
        token = res.json()["access_token"]

        me = self.client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()["role"], "admin")

    def test_unauthorized_access(self):
        res = self.client.get("/api/admin/users")
        self.assertEqual(res.status_code, 401)


if __name__ == "__main__":
    loader = unittest.TestLoader()
    suite = unittest.TestSuite()
    for case in [TestStudentModel, TestStorage, TestServices, TestDecorators, TestAPI]:
        suite.addTests(loader.loadTestsFromTestCase(case))

    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    failed = len(result.failures) + len(result.errors)
    print(f"\nNatija: {result.testsRun - failed}/{result.testsRun} muvaffaqiyatli")
    exit(1 if failed else 0)
