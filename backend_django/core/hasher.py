import bcrypt


def hash_password(password: str) -> str:
    """Hash password with bcrypt (10 rounds) compatible with Node bcryptjs."""
    salt = bcrypt.gensalt(rounds=10)
    hashed = bcrypt.hashpw(str(password).encode("utf-8"), salt)
    return hashed.decode("utf-8")


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify plaintext password against bcryptjs ($2a$/$2b$/$2y$) hash."""
    if not password or not stored_hash:
        return False
    try:
        return bcrypt.checkpw(str(password).encode("utf-8"), str(stored_hash).encode("utf-8"))
    except Exception:
        return False
