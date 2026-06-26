from models import User
from exceptions import AuthenticationError
from utils.security import verify_password, hash_password, is_hashed


class AuthService:
    def __init__(self, storage):
        self.storage = storage

    def login(self, username: str, password: str) -> User:
        user = self.storage.get_user(username)
        if not user or not verify_password(password, user.password):
            raise AuthenticationError()

        if not is_hashed(user.password):
            user.set_password(hash_password(password))
            self.storage.save_data()

        self.storage.log_action(username, "Tizimga kirdi")
        return user

    def logout(self, user: User) -> None:
        self.storage.log_action(user.username, "Tizimdan chiqdi")
