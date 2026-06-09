// Select the necessary elements
const startButton = document.getElementById('startButton');
const stopButton = document.getElementById('stopButton');
const emojiDisplay = document.getElementById('emojiDisplay');
const statusMessage = document.getElementById('statusMessage');

let recognition; // Variable for SpeechRecognition

// Check if the browser supports SpeechRecognition
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US'; // Set the language to English
} else {
    alert('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
}

// Start Listening
startButton.addEventListener('click', () => {
    if (recognition) {
        recognition.start();
        startButton.disabled = true;
        stopButton.disabled = false;
        statusMessage.textContent = "Listening...";
        statusMessage.style.color = "#4caf50";
    }
});

// Stop Listening
stopButton.addEventListener('click', () => {
    if (recognition) {
        recognition.stop();
        startButton.disabled = false;
        stopButton.disabled = true;
        statusMessage.textContent = "Processing...";
        statusMessage.style.color = "#ffa726";
    }
});

// Handle SpeechRecognition Events
if (recognition) {
    recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
            .map(result => result[0].transcript)
            .join('');
        sendTextToServer(transcript); // Send the recognized text to the server
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        statusMessage.textContent = "Error occurred in speech recognition.";
        statusMessage.style.color = "#f44336";
    };

    recognition.onend = () => {
        statusMessage.textContent = "Stopped listening.";
        statusMessage.style.color = "#2196f3";
        startButton.disabled = false;
        stopButton.disabled = true;
    };
}

// Function to send the text to the Flask server
function sendTextToServer(transcript) {
    fetch('/speech-to-emoji', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json', // Ensure the server gets JSON data
        },
        body: JSON.stringify({ text: transcript }), // Send the recognized text
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Server responded with status ${response.status}`);
            }
            return response.json(); // Parse the JSON response
        })
        .then(data => {
            if (data.emoji) {
                // Update the emoji display with the received emoji
                emojiDisplay.textContent = data.emoji;
                statusMessage.textContent = "Emoji updated successfully!";
                statusMessage.style.color = "#4caf50";
            } else {
                throw new Error("Invalid response format from server.");
            }
        })
        .catch(error => {
            console.error('Error communicating with server:', error);
            statusMessage.textContent = `Error communicating with server: ${error.message}`;
            statusMessage.style.color = "#f44336";
        });
}
