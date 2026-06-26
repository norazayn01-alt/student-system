class AppError(Exception):
    def __init__(self, message: str, code: str = "error"):
        self.message = message
        self.code = code
        super().__init__(message)


class AuthenticationError(AppError):
    def __init__(self, message: str = "Foydalanuvchi nomi yoki parol noto'g'ri"):
        super().__init__(message, "authentication_error")


class AuthorizationError(AppError):
    def __init__(self, message: str = "Bu amal uchun ruxsat yo'q"):
        super().__init__(message, "authorization_error")


class NotFoundError(AppError):
    def __init__(self, message: str = "Ma'lumot topilmadi"):
        super().__init__(message, "not_found")


class ValidationError(AppError):
    def __init__(self, message: str):
        super().__init__(message, "validation_error")


class DuplicateError(AppError):
    def __init__(self, message: str):
        super().__init__(message, "duplicate_error")
