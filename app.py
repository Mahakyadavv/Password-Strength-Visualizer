import re
import math
import random
import string
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enables Cross-Origin requests for React clients

# Very common dictionary passwords
COMMON_PASSWORDS = {
    "password", "password123", "123456", "123456789", "qwerty", "12345", "12345678", "111111",
    "security", "admin", "admin123", "welcome", "letmein", "sunshine", "iloveyou", "computer",
    "football", "secret", "password1", "monkey", "charles", "michael", "jordan", "daniel"
}

def calculate_entropy(password):
    length = len(password)
    if length == 0:
        return 0, 0

    has_lowercase = bool(re.search(r'[a-z]', password))
    has_uppercase = bool(re.search(r'[A-Z]', password))
    has_digits = bool(re.search(r'[0-9]', password))
    has_symbols = bool(re.search(r'[^a-zA-Z0-9]', password))

    pool_size = 0
    if has_lowercase:
        pool_size += 26
    if has_uppercase:
        pool_size += 26
    if has_digits:
        pool_size += 10
    if has_symbols:
        pool_size += 32

    if pool_size == 0:
        pool_size = 10

    entropy = length * math.log2(pool_size)
    return round(entropy, 1), pool_size

def run_password_analysis(password):
    length = len(password)
    if not password:
        return {
            "score": 0,
            "strength": "Weak",
            "entropy": 0,
            "crack_time": "Instantly",
            "checklist": {"length": False, "mixedCase": False, "numbers": False, "specialSymbols": False},
            "suggestions": ["Please enter a password with at least 1 character."]
        }

    # Match character sets
    has_lowercase = bool(re.search(r'[a-z]', password))
    has_uppercase = bool(re.search(r'[A-Z]', password))
    has_digits = bool(re.search(r'[0-9]', password))
    has_symbols = bool(re.search(r'[^a-zA-Z0-9]', password))

    entropy, pool_size = calculate_entropy(password)

    is_length_ok = length >= 12
    is_mixed_case = has_lowercase and has_uppercase
    is_numbers = has_digits
    is_special_symbols = has_symbols

    # Scoring out of 100
    score = 0
    
    # Length Weight (up to 35)
    score += min(35, length * 3.5 if length <= 10 else 35)
    
    # Pools Weight (up to 35)
    pools_count = sum([has_lowercase, has_uppercase, has_digits, has_symbols])
    score += pools_count * 8.75

    # Entropy Weight (up to 30)
    score += min(30, (entropy / 80.0) * 30)

    # Check common dictionary words
    clean_pass = password.lower().strip()
    is_common = clean_pass in COMMON_PASSWORDS
    if is_common:
        score = min(score, 12)

    score = int(max(0, min(100, round(score))))

    # Map labels
    if score >= 80:
        strength = "Very Strong"
    elif score >= 60:
        strength = "Strong"
    elif score >= 30:
        strength = "Medium"
    else:
        strength = "Weak"

    # Brute force estimates
    guesses_per_sec = 1e10  # 10 billion keys per sec
    total_guesses = 2 ** entropy
    seconds_to_crack = total_guesses / (2 * guesses_per_sec)

    crack_time = "Instantly"
    if seconds_to_crack < 1:
        crack_time = "Instantly"
    elif seconds_to_crack < 60:
        crack_time = f"{round(seconds_to_crack)} Seconds"
    elif seconds_to_crack < 3600:
        crack_time = f"{round(seconds_to_crack / 60)} Minutes"
    elif seconds_to_crack < 86400:
        crack_time = f"{round(seconds_to_crack / 3600)} Hours"
    elif seconds_to_crack < 2592000:
        crack_time = f"{round(seconds_to_crack / 86400)} Days"
    elif seconds_to_crack < 31536000:
        crack_time = f"{round(seconds_to_crack / 2592000)} Months"
    else:
        years = seconds_to_crack / 31536000
        if years >= 1e9:
            crack_time = "Trillions of Years"
        elif years >= 1e6:
            crack_time = f"{round(years / 1e6)} Million Years"
        elif years >= 1000:
            crack_time = f"{round(years / 1000)}k+ Years"
        else:
            crack_time = f"{round(years)} Years"

    suggestions = []
    if is_common:
        suggestions.append("Matches a highly common dictionary key pattern. Avoid standard list words.")
    if length < 12:
        suggestions.append("Increase key length. Length is the single most critical factor for strength.")
    if not is_mixed_case:
        suggestions.append("Combine upper and lower case letters to broaden search complexity.")
    if not is_numbers:
        suggestions.append("Include numerical digits (0-9) to secure your character pools.")
    if not is_special_symbols:
        suggestions.append("Add special symbols (e.g. !, $, #) to hinder dictionary substitution algorithms.")

    if not suggestions:
        suggestions.append("Splendid! Meets zero-trust standards with cryptographic durability.")

    return {
        "score": score,
        "strength": strength,
        "entropy": entropy,
        "crack_time": crack_time,
        "checklist": {
            "length": is_length_ok,
            "mixedCase": is_mixed_case,
            "numbers": is_numbers,
            "specialSymbols": is_special_symbols
        },
        "suggestions": suggestions
    }

@app.route('/analyze-password', methods=['POST'])
def analyze_password():
    data = request.get_json() or {}
    password = data.get('password', '')
    result = run_password_analysis(password)
    return jsonify(result)

@app.route('/generate-password', methods=['POST'])
def generate_password():
    data = request.get_json() or {}
    length = int(data.get('length', 16))
    length = max(8, min(64, length))
    
    uppercase = bool(data.get('uppercase', True))
    lowercase = bool(data.get('lowercase', True))
    numbers = bool(data.get('numbers', True))
    symbols = bool(data.get('symbols', True))

    pool = ""
    guaranteed = []

    if uppercase:
        pool += string.ascii_uppercase
        guaranteed.append(random.choice(string.ascii_uppercase))
    if lowercase:
        pool += string.ascii_lowercase
        guaranteed.append(random.choice(string.ascii_lowercase))
    if numbers:
        pool += string.digits
        guaranteed.append(random.choice(string.digits))
    if symbols:
        symbol_chars = '!@#$%^&*()_+-=[]{}|;:\",./<>?`~'
        pool += symbol_chars
        guaranteed.append(random.choice(symbol_chars))

    if not pool:
        pool = string.ascii_lowercase + string.digits
        guaranteed.append(random.choice(string.ascii_lowercase))
        guaranteed.append(random.choice(string.digits))

    # Keep filling characters up to requested range
    result = list(guaranteed)
    while len(result) < length:
        result.append(random.choice(pool))

    # Random shuffle
    random.shuffle(result)
    result_str = "".join(result)

    # Calculate entropy of generated password
    unique_pool_size = len(set(pool))
    entropy = round(length * math.log2(unique_pool_size), 1)

    return jsonify({
        "password": result_str,
        "entropy": entropy
    })

if __name__ == '__main__':
    # Listen on port 5000 by default for secondary local execution
    app.run(host='0.0.0.0', port=5000, debug=True)
