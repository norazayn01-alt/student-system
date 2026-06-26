from functools import wraps
from datetime import datetime


def require_role(*allowed_roles):
    def decorator(func):
        @wraps(func)
        def wrapper(self, *args, **kwargs):
            if hasattr(self, 'current_user') and self.current_user:
                user_role = self.current_user.get_role()
                if user_role in allowed_roles:
                    return func(self, *args, **kwargs)
                else:
                    print(f"\nXatolik: Bu funksiya uchun ruxsat yo'q!")
                    print(f"Kerakli rol: {', '.join(allowed_roles)}")
                    print(f"Sizning rolingiz: {user_role}")
                    return None
            else:
                print("\nXatolik: Tizimga kirishingiz kerak!")
                return None

        return wrapper

    return decorator


def log_action(action_name):
    def decorator(func):
        @wraps(func)
        def wrapper(self, *args, **kwargs):
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            user = "Noma'lum"

            if hasattr(self, 'current_user') and self.current_user:
                user = self.current_user.username

            print(f"\n[{timestamp}] {user} - {action_name}")

            try:
                result = func(self, *args, **kwargs)

                if hasattr(self, 'storage'):
                    self.storage.log_action(user, action_name)

                return result
            except Exception as e:
                error_msg = f"Xatolik: {action_name} bajarilmadi - {str(e)}"
                print(error_msg)

                if hasattr(self, 'storage'):
                    self.storage.log_action(user, error_msg)

                return None

        return wrapper

    return decorator


def validate_input(input_type, min_val=None, max_val=None):
    def decorator(func):
        @wraps(func)
        def wrapper(self, *args, **kwargs):
            try:
                result = func(self, *args, **kwargs)

                if result is not None:
                    if input_type == 'int':
                        value = int(result)
                        if min_val is not None and value < min_val:
                            print(f"Xatolik: Qiymat {min_val} dan kichik bo'lmasligi kerak")
                            return None
                        if max_val is not None and value > max_val:
                            print(f"Xatolik: Qiymat {max_val} dan katta bo'lmasligi kerak")
                            return None
                        return value

                    elif input_type == 'float':
                        value = float(result)
                        if min_val is not None and value < min_val:
                            print(f"Xatolik: Qiymat {min_val} dan kichik bo'lmasligi kerak")
                            return None
                        if max_val is not None and value > max_val:
                            print(f"Xatolik: Qiymat {max_val} dan katta bo'lmasligi kerak")
                            return None
                        return value

                    elif input_type == 'str':
                        if isinstance(result, str) and result.strip():
                            return result.strip()
                        print("Xatolik: Bo'sh qiymat kiritildi")
                        return None

                return result

            except ValueError as e:
                print(f"Xatolik: Noto'g'ri formatda ma'lumot kiritildi - {input_type} kerak")
                return None
            except Exception as e:
                print(f"Xatolik: {str(e)}")
                return None

        return wrapper

    return decorator