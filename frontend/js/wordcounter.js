const analyzeButton = document.getElementById("analyze-btn");
const textInput = document.getElementById("text-input");
const fileInput = document.getElementById("file-input");

const totalWords = document.getElementById("total-words");
const uniqueWords = document.getElementById("unique-words");
const totalCharacters = document.getElementById("total-characters");
const totalSentences = document.getElementById("total-sentences");

const topWords = document.getElementById("top-words");
const analyzerMessage = document.getElementById("analyzer-message");

let wordChart = null;


// TXT FILE UPLOAD
fileInput.addEventListener("change", (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".txt")) {
        analyzerMessage.textContent = "Please upload a TXT file.";
        fileInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
        textInput.value = e.target.result;
        analyzerMessage.textContent = "File loaded successfully!";
    };

    reader.onerror = () => {
        analyzerMessage.textContent = "Unable to read the file.";
    };

    reader.readAsText(file);
});


// ANALYZE TEXT
async function analyzeText() {
    const text = textInput.value.trim();

    if (!text) {
        analyzerMessage.textContent = "Please enter some text first.";
        return;
    }

    try {
        analyzeButton.disabled = true;
        analyzerMessage.textContent = "Analyzing your text...";

        const response = await fetch(
            "http://127.0.0.1:5000/api/word-counter",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ text })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Analysis failed.");
        }

        // DISPLAY RESULTS
        totalWords.textContent = data.total_words;
        uniqueWords.textContent = data.unique_words;
        totalCharacters.textContent = data.total_characters;
        totalSentences.textContent = data.total_sentences;

        // TOP 10 WORDS
        topWords.innerHTML = "";

        if (data.top_words.length === 0) {
            topWords.textContent = "No words found.";
        } else {
            data.top_words.forEach((item, index) => {
                const wordItem = document.createElement("div");

                const wordName = document.createElement("span");
                wordName.textContent = `${index + 1}. ${item.word}`;

                const wordCount = document.createElement("strong");
                wordCount.textContent = `${item.count} times`;

                wordItem.appendChild(wordName);
                wordItem.appendChild(wordCount);

                topWords.appendChild(wordItem);
            });
        }

        // WORD FREQUENCY CHART
        updateChart(data.top_words);

        analyzerMessage.textContent = "Text analysis completed successfully!";

    } catch (error) {
        analyzerMessage.textContent = error.message;
    } finally {
        analyzeButton.disabled = false;
    }
}


// CREATE OR UPDATE CHART
function updateChart(words) {
    const canvas = document.getElementById("word-chart");

    if (wordChart) {
        wordChart.destroy();
    }

    wordChart = new Chart(canvas, {
        type: "bar",

        data: {
            labels: words.map(item => item.word),

            datasets: [{
                label: "Word Frequency",
                data: words.map(item => item.count),
                backgroundColor: [
                    "#38bdf8",
                    "#8b5cf6",
                    "#6366f1",
                    "#a78bfa",
                    "#0ea5e9",
                    "#7c3aed",
                    "#818cf8",
                    "#06b6d4",
                    "#9333ea",
                    "#4f46e5"
                ],
                borderRadius: 7
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,

            plugins: {
                legend: {
                    labels: {
                        color: "#ffffff"
                    }
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: "#ffffff"
                    },
                    grid: {
                        color: "rgba(255,255,255,0.08)"
                    }
                },

                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#ffffff",
                        precision: 0
                    },
                    grid: {
                        color: "rgba(255,255,255,0.08)"
                    }
                }
            }
        }
    });
}


analyzeButton.addEventListener("click", analyzeText);