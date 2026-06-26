import hashlib
import secrets


HASH_PREFIX = "sha256$"


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.sha256(f"{salt}{password}".encode()).hexdigest()
    return f"{HASH_PREFIX}{salt}${digest}"


def verify_password(plain: str, stored: str) -> bool:
    if is_hashed(stored):
        try:
            _, salt, digest = stored.split("$", 2)
            return hashlib.sha256(f"{salt}{plain}".encode()).hexdigest() == digest
        except ValueError:
            return False
    return plain == stored


def is_hashed(password: str) -> bool:
    return password.startswith(HASH_PREFIX)
