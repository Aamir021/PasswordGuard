# Common Password Database

COMMON_PASSWORDS = {
    "password",
    "123456",
    "12345678",
    "123456789",
    "qwerty",
    "admin",
    "welcome",
    "letmein",
    "abc123",
    "iloveyou",
    "password123",
    "admin123",
    "pass123",
    "monkey",
    "dragon",
    "football",
    "login",
    "master",
    "sunshine",
    "princess"
}


def is_common_password(password):
    """
    Check whether a password exists
    in our common password database.
    """

    return password.lower() in COMMON_PASSWORDS

def has_predictable_pattern(password):
    """
    Detect repeated characters, sequences
    and common keyboard patterns.
    """

    text = password.lower()

    # Check repeated characters (e.g. aaaa)
    for i in range(len(text) - 3):
        if len(set(text[i:i + 4])) == 1:
            return True

    # Check sequential numbers and letters
    sequences = [
        "0123456789",
        "abcdefghijklmnopqrstuvwxyz"
    ]

    for sequence in sequences:
        reverse_sequence = sequence[::-1]

        for i in range(len(sequence) - 3):
            pattern = sequence[i:i + 4]
            reverse_pattern = reverse_sequence[i:i + 4]

            if pattern in text or reverse_pattern in text:
                return True

    # Check common keyboard patterns
    keyboard_patterns = [
        "qwerty",
        "asdf",
        "zxcv",
        "1234"
    ]

    for pattern in keyboard_patterns:
        if pattern in text:
            return True

    return False