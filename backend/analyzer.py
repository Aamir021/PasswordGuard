import math
import re
import string

COMMON_PASSWORDS = {
    "123456", "123456789", "12345678", "12345",
    "password", "password123", "password1",
    "admin", "admin123", "qwerty", "qwerty123",
    "abc123", "111111", "123123", "iloveyou",
    "welcome", "letmein", "monkey", "dragon",
    "football", "sunshine", "master", "login",
    "princess", "passw0rd", "india123", "india@123"
}


def normalize_password(password):
    leet_map = str.maketrans({
        "@": "a", "4": "a", "3": "e",
        "1": "i", "!": "i", "0": "o",
        "5": "s", "$": "s", "7": "t"
    })

    password = password.lower().translate(leet_map)
    return re.sub(r"[^a-z0-9]", "", password)


def is_common_password(password):
    normalized = normalize_password(password)

    common_normalized = {
        normalize_password(item)
        for item in COMMON_PASSWORDS
    }

    if normalized in common_normalized:
        return True

    common_bases = [
        "password", "qwerty", "admin",
        "welcome", "letmein", "iloveyou"
    ]

    for base in common_bases:
        if normalized.startswith(base) and len(normalized) <= len(base) + 6:
            return True

    return False


def has_predictable_pattern(password):
    lower = password.lower()
    normalized = normalize_password(password)

    # Sequential characters: abc, 123, 987
    for i in range(len(normalized) - 2):
        a, b, c = normalized[i:i + 3]

        if ord(b) - ord(a) == 1 and ord(c) - ord(b) == 1:
            return True

        if ord(a) - ord(b) == 1 and ord(b) - ord(c) == 1:
            return True

    # Repeated characters
    if re.search(r"(.)\1{2,}", lower):
        return True

    # Repeated groups
    if re.search(r"(.{2,4})\1+", lower):
        return True

    keyboard_patterns = [
        "qwerty", "asdf", "zxcv",
        "qwert", "12345", "98765"
    ]

    return any(pattern in lower for pattern in keyboard_patterns)


def analyze_password(password):
    length = len(password)

    uppercase = any(c.isupper() for c in password)
    lowercase = any(c.islower() for c in password)
    digits = any(c.isdigit() for c in password)
    special = any(c in string.punctuation for c in password)

    character_types = sum([
        uppercase, lowercase, digits, special
    ])

    character_pool = 0

    if lowercase:
        character_pool += 26
    if uppercase:
        character_pool += 26
    if digits:
        character_pool += 10
    if special:
        character_pool += len(string.punctuation)

    entropy = (
        length * math.log2(character_pool)
        if character_pool and length else 0
    )

    common_password = is_common_password(password)
    predictable_pattern = has_predictable_pattern(password)

    # Educational strength scoring heuristic
    score = min(length, 16) / 16 * 48
    score += character_types * 9

    if length >= 12:
        score += 8

    if length >= 16:
        score += 5

    if common_password:
        score -= 45

    if predictable_pattern:
        score -= 18

    if re.search(r"(.)\1{2,}", password):
        score -= 10

    score = max(0, min(100, round(score)))

    if score >= 75:
        strength = "Strong"
        color = "strong"
        description = "Good password characteristics."

    elif score >= 45:
        strength = "Moderate"
        color = "moderate"
        description = "Improve a few password characteristics."

    else:
        strength = "Weak"
        color = "weak"
        description = "This password may be easier to guess."

    recommendations = []

    if length < 12:
        recommendations.append("Use at least 12 characters.")

    if not uppercase:
        recommendations.append("Add uppercase letters (A-Z).")

    if not lowercase:
        recommendations.append("Add lowercase letters (a-z).")

    if not digits:
        recommendations.append("Add numbers (0-9).")

    if not special:
        recommendations.append("Consider adding special characters.")

    if common_password:
        recommendations.append(
            "Avoid common passwords and simple variations."
        )

    if predictable_pattern:
        recommendations.append(
            "Avoid predictable sequences and repeated characters."
        )

    if not recommendations:
        recommendations.append(
            "Your password has a good mix of length and character types."
        )

    recommendations.append(
        "Use a unique password for every account."
    )

    recommendations.append(
        "Consider using a trusted password manager."
    )

    return {
        "strength": strength,
        "score": score,
        "length": length,
        "entropy": round(entropy, 2),
        "uppercase": uppercase,
        "lowercase": lowercase,
        "digits": digits,
        "special_characters": special,
        "character_types": character_types,
        "common_password": common_password,
        "predictable_pattern": predictable_pattern,
        "color": color,
        "description": description,
        "recommendations": recommendations
    }