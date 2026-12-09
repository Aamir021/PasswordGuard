from flask import Flask, render_template, request, jsonify
from backend.analyzer import analyze_password

app = Flask(
    __name__,
    template_folder="../templates",
    static_folder="../static",
    static_url_path="/static"
)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/analyze", methods=["POST"])
def analyze():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Invalid request. JSON data is required."
        }), 400

    password = data.get("password")

    if not isinstance(password, str):
        return jsonify({
            "error": "Password must be a string."
        }), 400

    if not password:
        return jsonify({
            "error": "Please enter a password."
        }), 400

    if len(password) > 256:
        return jsonify({
            "error": "Password must not exceed 256 characters."
        }), 400

    try:
        result = analyze_password(password)
        return jsonify(result), 200

    except Exception:
        app.logger.exception("Password analysis failed.")

        return jsonify({
            "error": "An internal error occurred."
        }), 500


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )