import random
import time


class NumberGuessingGame:

    def __init__(self):
        self.difficulties = {
            "easy": {
                "min": 1,
                "max": 50,
                "time": 60,
                "multiplier": 1
            },
            "medium": {
                "min": 1,
                "max": 100,
                "time": 45,
                "multiplier": 2
            },
            "hard": {
                "min": 1,
                "max": 200,
                "time": 30,
                "multiplier": 3
            }
        }

        self.start("easy")

    def start(self, difficulty="easy"):
        if difficulty not in self.difficulties:
            difficulty = "easy"

        settings = self.difficulties[difficulty]

        self.difficulty = difficulty
        self.min_number = settings["min"]
        self.max_number = settings["max"]
        self.time_limit = settings["time"]
        self.multiplier = settings["multiplier"]

        self.secret_number = random.randint(
            self.min_number,
            self.max_number
        )

        self.attempts = 0
        self.score = 0
        self.game_over = False
        self.start_time = time.time()
        self.end_time = self.start_time + self.time_limit

        return self.get_status("New game started!")

    def get_time_left(self):
        remaining = self.end_time - time.time()
        return max(0, int(remaining))

    def get_hint(self):
        if self.secret_number % 2 == 0:
            return "Hint: The number is even."
        return "Hint: The number is odd."

    def make_guess(self, guess):
        if self.game_over:
            return self.get_status(
                "Game is over! Start a new game."
            )

        if time.time() >= self.end_time:
            self.game_over = True
            return self.get_status(
                "Time's up! Better luck next time."
            )

        if not isinstance(guess, int) or isinstance(guess, bool):
            return {"error": "Please enter a valid whole number."}

        if not self.min_number <= guess <= self.max_number:
            return {
                "error": f"Enter a number between {self.min_number} and {self.max_number}."
            }

        self.attempts += 1

        if guess < self.secret_number:
            message = "Too Low! Try a higher number."

        elif guess > self.secret_number:
            message = "Too High! Try a lower number."

        else:
            self.game_over = True

            time_bonus = self.get_time_left() * 10
            attempt_bonus = max(
                0, 100 - (self.attempts * 10)
            )

            self.score = (
                (time_bonus + attempt_bonus)
                * self.multiplier
            )

            message = "Congratulations! You guessed it!"

        return {
            "message": message,
            "attempts": self.attempts,
            "game_over": self.game_over,
            "correct": guess == self.secret_number,
            "score": self.score,
            "time_left": self.get_time_left(),
            "hint": self.get_hint()
        }

    def restart(self):
        return self.start(self.difficulty)

    def get_status(self, message=""):
        return {
            "message": message,
            "difficulty": self.difficulty,
            "min_number": self.min_number,
            "max_number": self.max_number,
            "time_limit": self.time_limit,
            "time_left": self.get_time_left(),
            "attempts": self.attempts,
            "score": self.score,
            "game_over": self.game_over,
            "hint": self.get_hint()
        }