from flask import Flask, request, jsonify
from flask_cors import CORS
from game import NumberGuessingGame
from word_counter import analyze_text

app = Flask(__name__)
CORS(app)

game = NumberGuessingGame()


@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to NumQuest!",
        "status": "Backend is running successfully"
    })


@app.route("/api/game/start", methods=["POST"])
def start_game():
    data = request.get_json(silent=True) or {}
    difficulty = data.get("difficulty", "easy")

    if difficulty not in ["easy", "medium", "hard"]:
        return jsonify({"error": "Invalid difficulty level"}), 400

    return jsonify(game.start(difficulty))


@app.route("/api/game/guess", methods=["POST"])
def guess_number():
    data = request.get_json(silent=True) or {}
    guess = data.get("guess")

    if not isinstance(guess, int) or isinstance(guess, bool):
        return jsonify({"error": "Enter a valid whole number"}), 400

    result = game.make_guess(guess)

    if "error" in result:
        return jsonify(result), 400

    return jsonify(result)


@app.route("/api/game/restart", methods=["POST"])
def restart_game():
    return jsonify(game.restart())


@app.route("/api/game/status", methods=["GET"])
def game_status():
    return jsonify(game.get_status())


@app.route("/api/word-counter", methods=["POST"])
def word_counter():
    data = request.get_json(silent=True) or {}
    text = data.get("text", "")

    if not isinstance(text, str):
        return jsonify({"error": "Text must be a string"}), 400

    return jsonify(analyze_text(text))


if __name__ == "__main__":
    app.run(debug=True)