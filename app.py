from flask import Flask, render_template, request, jsonify
import joblib

app = Flask(__name__)

# Load the pre-trained vectorizer and model
vectorizer = joblib.load('vectorizer.pkl')
model = joblib.load('train_model.pkl')

# Updated emoji mapping
emoji_mapping = {
    "happy": "😊",
    "sad": "😢",
    "angry": "😠",
    "hungry": "🍔",
    "tired": "😴",
    "excited": "🎉",
    "surprised": "😮",
    "confused": "😕",
    "love": "❤️",
    "laugh": "😂",
    "cool": "😎",
    "cry": "😭",
    "sleepy": "😪",
    "sick": "🤒",
    "scared": "😨",
    "bored": "🥱",
    "shocked": "😱",
    "thinking": "🤔",
    "wink": "😉",
    "blush": "☺️",
    "party": "🥳",
    "fear": "😰",
    "annoyed": "😒",
    "relaxed": "😌",
    "proud": "😌",
    "celebrate": "🎊",
    "frustrated": "😤",
    "nervous": "😬",
    "grateful": "🙏",
    "hopeful": "🤞",
    "shy": "😳",
    "victory": "✌️",
    "lazy": "🛌",
    "fun": "😄",
    "study": "📚",
    "work": "💻",
    "sports": "⚽",
    "music": "🎵",
    "art": "🎨",
    "travel": "✈️",
    "rain": "🌧️",
    "sunny": "☀️",
    "snow": "❄️",
    "coffee": "☕",
    "tea": "🍵",
    "birthday": "🎂",
    "shopping": "🛍️",
    "friendship": "🤝",
    "family": "👨‍👩‍👧‍👦",
    "pet": "🐶",
    "flower": "🌸",
    "nature": "🌿",
    "book": "📖",
    "movie": "🎬",
    "dance": "💃",
    "star": "⭐",
    "moon": "🌙",
    "fire": "🔥",
    "water": "💧",
    "air": "💨",
    "earth": "🌍",
    "cry": "😭"
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/speech-to-emoji', methods=['POST'])
def speech_to_emoji():
    try:
        data = request.get_json()
        text = data.get('text', '').lower()

        if not text:
            return jsonify({'error': 'No text provided.'}), 400

        # Preprocess text using vectorizer
        text_vectorized = vectorizer.transform([text])

        # Predict sentiment using the model
        prediction = model.predict(text_vectorized)[0]

        # Match prediction or text to an emoji
        emoji = None
        for keyword, emo in emoji_mapping.items():
            if keyword in text:
                emoji = emo
                break

        if not emoji:
            emoji = "🤷"  # Default emoji if no match is found

        return jsonify({'emoji': emoji, 'recognized_text': text})

    except Exception as e:
        return jsonify({'error': f"An error occurred: {str(e)}"}), 500

if __name__ == '__main__':
    app.run(debug=True)
