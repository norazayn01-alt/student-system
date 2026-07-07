"""FastAPI REST API — Talabalar tizimi backend."""

from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from pydantic import BaseModel, Field

from exceptions import AppError, AuthenticationError
from models import User
from services import AuthService, ReportService, StudentService, UserService
from storage import Storage

SECRET_KEY = "student-system-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

app = FastAPI(
    title="Talabalar Tizimi API",
    description="Talabalar taraqqiyoti va davomati boshqaruv tizimi",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

storage = Storage()
auth_service = AuthService(storage)
user_service = UserService(storage)
student_service = StudentService(storage)
report_service = ReportService(storage)

security = HTTPBearer(auto_error=False)


# ── Schemas ──────────────────────────────────────────────────

class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class CreateUserRequest(BaseModel):
    role: str = Field(..., pattern="^(admin|teacher|student)$")
    username: str
    password: str
    full_name: str
    subject: str = ""
    student_id: str = ""
    class_group: str = "9-A"


class ResetPasswordRequest(BaseModel):
    new_password: str


class AttendanceRequest(BaseModel):
    student_id: str
    status: str = Field(..., pattern="^(keldi|kelmadi|sababli)$")
    date: Optional[str] = None


class GradeRequest(BaseModel):
    student_id: str
    subject: str
    grade: float = Field(..., ge=0, le=100)
    date: Optional[str] = None


class MessageResponse(BaseModel):
    message: str


# ── Auth helpers ─────────────────────────────────────────────

def create_access_token(username: str, role: str) -> str:
    expire = datetime.utcnow() + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    payload = {"sub": username, "role": role, "exp": expire}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> User:
    if not credentials:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Token talab qilinadi")

    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if not username:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Token yaroqsiz")
    except JWTError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Token yaroqsiz")

    user = storage.get_user(username)
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Foydalanuvchi topilmadi")
    return user


def require_roles(*roles):
    def dependency(user: User = Depends(get_current_user)) -> User:
        if user.get_role() not in roles:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Ruxsat yo'q")
        return user

    return dependency


def handle_app_error(exc: AppError) -> HTTPException:
    status_map = {
        "authentication_error": status.HTTP_401_UNAUTHORIZED,
        "authorization_error": status.HTTP_403_FORBIDDEN,
        "not_found": status.HTTP_404_NOT_FOUND,
        "validation_error": status.HTTP_400_BAD_REQUEST,
        "duplicate_error": status.HTTP_409_CONFLICT,
    }
    return HTTPException(status_map.get(exc.code, 400), exc.message)


# ── Routes ───────────────────────────────────────────────────

@app.get("/api/health")
def health_check():
    return {"status": "ok", "users_count": len(storage.users)}


@app.get("/api/metadata")
def get_metadata(user: User = Depends(get_current_user)):
    """Return teachers, class groups, and subjects for navbar dropdowns."""
    teachers = []
    groups = set()
    subjects = set()
    for u in storage.users.values():
        if isinstance(u, dict):
            role = u.get("role", "")
            if role == "teacher":
                teachers.append({
                    "username": u.get("username", ""),
                    "full_name": u.get("full_name", ""),
                    "subject": u.get("subject", ""),
                })
                if u.get("subject"):
                    subjects.add(u["subject"])
            if u.get("class_group"):
                groups.add(u["class_group"])
            for g in u.get("grades", []):
                if g.get("subject"):
                    subjects.add(g["subject"])
    return {
        "teachers": teachers,
        "groups": sorted(groups),
        "subjects": sorted(subjects),
    }


@app.post("/api/auth/login", response_model=TokenResponse)
def login(data: LoginRequest):
    try:
        user = auth_service.login(data.username, data.password)
        token = create_access_token(user.username, user.get_role())
        return TokenResponse(
            access_token=token,
            user=user.to_public_dict(),
        )
    except AppError as e:
        raise handle_app_error(e)


@app.post("/api/auth/logout", response_model=MessageResponse)
def logout(user: User = Depends(get_current_user)):
    auth_service.logout(user)
    return MessageResponse(message="Tizimdan chiqildi")


@app.get("/api/auth/me")
def get_me(user: User = Depends(get_current_user)):
    return user.to_public_dict()


# ── Admin routes ─────────────────────────────────────────────

@app.get("/api/admin/users")
def list_users(user: User = Depends(require_roles("admin"))):
    return user_service.list_users()


@app.post("/api/admin/users", status_code=status.HTTP_201_CREATED)
def create_user(data: CreateUserRequest, user: User = Depends(require_roles("admin"))):
    try:
        return user_service.create_user(
            role=data.role,
            username=data.username,
            password=data.password,
            full_name=data.full_name,
            subject=data.subject,
            student_id=data.student_id,
            class_group=data.class_group,
        )
    except AppError as e:
        raise handle_app_error(e)


@app.delete("/api/admin/users/{username}", response_model=MessageResponse)
def delete_user(username: str, user: User = Depends(require_roles("admin"))):
    try:
        user_service.delete_user(username)
        return MessageResponse(message="Foydalanuvchi o'chirildi")
    except AppError as e:
        raise handle_app_error(e)


@app.put("/api/admin/users/{username}/password", response_model=MessageResponse)
def reset_password(
    username: str,
    data: ResetPasswordRequest,
    user: User = Depends(require_roles("admin")),
):
    try:
        user_service.reset_password(username, data.new_password)
        return MessageResponse(message="Parol yangilandi")
    except AppError as e:
        raise handle_app_error(e)


@app.get("/api/admin/logs")
def get_logs(user: User = Depends(require_roles("admin")), limit: int = 20):
    return {"logs": user_service.get_logs(limit)}


@app.get("/api/admin/statistics")
def get_statistics(user: User = Depends(require_roles("admin"))):
    return student_service.get_statistics()


@app.post("/api/admin/report")
def generate_report(user: User = Depends(require_roles("admin"))):
    try:
        filename = report_service.generate_report("full", user.username)
        return {"message": "Hisobot yaratildi", "filename": filename}
    except AppError as e:
        raise handle_app_error(e)


# ── Teacher routes ───────────────────────────────────────────

@app.post("/api/teacher/attendance")
def mark_attendance(data: AttendanceRequest, user: User = Depends(require_roles("teacher", "admin"))):
    try:
        return student_service.mark_attendance(user, data.student_id, data.status, data.date)
    except AppError as e:
        raise handle_app_error(e)


@app.post("/api/teacher/grades")
def add_grade(data: GradeRequest, user: User = Depends(require_roles("teacher", "admin"))):
    try:
        return student_service.add_grade(
            user, data.student_id, data.subject, data.grade, data.date
        )
    except AppError as e:
        raise handle_app_error(e)


@app.get("/api/teacher/students")
def teacher_list_students(user: User = Depends(require_roles("teacher", "admin"))):
    return student_service.list_students()


@app.get("/api/teacher/students/{student_id}")
def teacher_get_student(student_id: str, user: User = Depends(require_roles("teacher", "admin"))):
    try:
        return student_service.get_student(student_id)
    except AppError as e:
        raise handle_app_error(e)


@app.get("/api/teacher/reports/attendance")
def attendance_report(user: User = Depends(require_roles("teacher", "admin"))):
    return student_service.get_attendance_report()


@app.get("/api/teacher/reports/grades")
def grades_report(user: User = Depends(require_roles("teacher", "admin"))):
    return student_service.get_grades_report()


# ── Student routes ───────────────────────────────────────────

@app.get("/api/student/profile")
def student_profile(user: User = Depends(require_roles("student"))):
    try:
        return student_service.get_my_profile(user)
    except AppError as e:
        raise handle_app_error(e)


@app.get("/api/student/grades")
def student_grades(user: User = Depends(require_roles("student"))):
    profile = student_service.get_my_profile(user)
    return {
        "grades": profile.get("grades", []),
        "average_grade": profile.get("average_grade", 0),
    }


@app.get("/api/student/attendance")
def student_attendance(user: User = Depends(require_roles("student"))):
    profile = student_service.get_my_profile(user)
    return {
        "attendance": profile.get("attendance", []),
        "attendance_percentage": profile.get("attendance_percentage", 0),
    }


@app.get("/api/student/progress")
def student_progress(user: User = Depends(require_roles("student"))):
    profile = student_service.get_my_profile(user)
    return {
        "average_grade": profile.get("average_grade", 0),
        "attendance_percentage": profile.get("attendance_percentage", 0),
        "is_at_risk": profile.get("is_at_risk", False),
    }
