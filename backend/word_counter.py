import re
from collections import Counter


def analyze_text(text):

    # Extract words
    words = re.findall(
        r"\b[a-zA-Z0-9']+\b",
        text.lower()
    )

    # Total and unique words
    total_words = len(words)
    unique_words = len(set(words))

    # Character count (excluding spaces)
    total_characters = len(
        re.sub(r"\s", "", text)
    )

    # Sentence count
    sentences = re.findall(
        r"[^.!?]+[.!?]+|[^.!?]+$",
        text.strip()
    )

    total_sentences = len([
        sentence for sentence in sentences
        if sentence.strip()
    ])

    # Word frequency
    word_frequency = Counter(words)

    top_words = word_frequency.most_common(10)

    return {
        "total_words": total_words,
        "unique_words": unique_words,
        "total_characters": total_characters,
        "total_sentences": total_sentences,

        "top_words": [
            {
                "word": word,
                "count": count
            }
            for word, count in top_words
        ]
    }