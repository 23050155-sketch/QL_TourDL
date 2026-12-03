import re
import string


def validate_strong_password(value: str) -> str:
    if not 8 <= len(value) <= 128:
        raise ValueError("Mật khẩu phải có từ 8 đến 128 ký tự")

    if not re.search(r"[A-Z]", value):
        raise ValueError("Mật khẩu phải có ít nhất một chữ hoa")

    if not re.search(r"[a-z]", value):
        raise ValueError("Mật khẩu phải có ít nhất một chữ thường")

    if not re.search(r"[0-9]", value):
        raise ValueError("Mật khẩu phải có ít nhất một chữ số")

    if not any(c in string.punctuation for c in value):
        raise ValueError("Mật khẩu phải có ít nhất một ký tự đặc biệt")

    return value


def validate_registration_phone(value: str) -> str:
    if not isinstance(value, str):
        raise ValueError("Số điện thoại là bắt buộc")

    if not re.fullmatch(r"0[0-9]{9}", value):
        raise ValueError("Số điện thoại phải đúng 10 số và bắt đầu bằng 0")

    return value
