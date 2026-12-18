import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

from game import NumberGuessingGame
from word_counter import analyze_text

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_FOLDER = os.path.abspath(
    os.path.join(BASE_DIR, "..", "public")
)

app = Flask(__name__, static_folder=PUBLIC_FOLDER, static_url_path="")
CORS(app)

game = NumberGuessingGame()


@app.route("/")
def home():
    return send_from_directory(PUBLIC_FOLDER, "index.html")


@app.route("/api/game/start", methods=["POST"])
def start_game():
    data = request.get_json(silent=True) or {}
    difficulty = data.get("difficulty", "easy")
    return jsonify(game.start(difficulty))


@app.route("/api/game/guess", methods=["POST"])
def guess():
    data = request.get_json(silent=True) or {}
    user_guess = data.get("guess")

    try:
        user_guess = int(user_guess)
    except (ValueError, TypeError):
        return jsonify({"error": "Enter a valid whole number."}), 400

    return jsonify(game.make_guess(user_guess))


@app.route("/api/game/restart", methods=["POST"])
def restart():
    return jsonify(game.restart())


@app.route("/api/game/status", methods=["GET"])
def status():
    return jsonify(game.get_status())


@app.route("/api/word-counter", methods=["POST"])
def word_counter():
    data = request.get_json(silent=True) or {}
    return jsonify(analyze_text(data.get("text", "")))


if __name__ == "__main__":
    app.run(debug=True)