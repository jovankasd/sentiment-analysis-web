import os
from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from torch.nn.functional import softmax
import torch
from wordcloud import WordCloud
import io
import base64
from datetime import datetime

app = Flask(__name__)

basedir = os.path.abspath(os.path.dirname(__file__))
db_path = os.path.join(app.instance_path, 'sentiments.db')
if not os.path.exists(app.instance_path):
    os.makedirs(app.instance_path)

app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class Review(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.Text, nullable=False)
    sentiment = db.Column(db.String(50), nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'text': self.text,
            'sentiment': self.sentiment,
            'confidence': self.confidence,
            'timestamp': self.timestamp.isoformat()
        }

MODEL_NAME = "w11wo/indonesian-roberta-base-sentiment-classifier"
tokenizer = None
model = None

def load_model():
    global tokenizer, model
    if tokenizer is None or model is None:
        print(f"Memuat model AI ({MODEL_NAME})... Mohon tunggu sebentar pada analisis pertama.")
        tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
        model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME)
        print("Model berhasil dimuat!")

with app.app_context():
    db.create_all()

PROFANITY_WORDS = ["anjing", "bangsat", "tai", "goblok", "kontol", "babi", "tolol", "bajingan", "asu", "monyet"]

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.json
    text = data.get('text', '').strip()
    
    if not text:
        return jsonify({'error': 'Teks tidak boleh kosong.'}), 400

    load_model()
    inputs = tokenizer(text, return_tensors="pt", truncation=True, padding=True, max_length=512)
    with torch.no_grad():
        outputs = model(**inputs)
        probs = softmax(outputs.logits, dim=1).numpy()[0]
        
    top_label_idx = probs.argmax()
    sentiment = ['Positive', 'Neutral', 'Negative'][top_label_idx]
    top_score = float(probs[top_label_idx])

    contains_profanity = any(word in text.lower() for word in PROFANITY_WORDS)
    if contains_profanity:
        sentiment = 'Negative'
        top_score = 0.99
        probs = [0.005, 0.005, 0.99]
    
    try:
        new_review = Review(text=text, sentiment=sentiment, confidence=top_score)
        db.session.add(new_review)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"Database error: {e}")

    confidence_breakdown = dict(zip(['Positive', 'Neutral', 'Negative'], map(float, probs)))

    wc_img = generate_wordcloud(text)

    return jsonify({
        'sentiment': sentiment,
        'confidence_score': top_score,
        'confidence_breakdown': confidence_breakdown,
        'wordcloud': wc_img,
        'profanity_detected': contains_profanity
    })

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard_data():
    try:
        reviews = Review.query.order_by(Review.timestamp.desc()).all()
        total = len(reviews)
        
        pos_reviews = [r for r in reviews if r.sentiment == 'Positive']
        neu_reviews = [r for r in reviews if r.sentiment == 'Neutral']
        neg_reviews = [r for r in reviews if r.sentiment == 'Negative']
        
        avg_conf = sum(r.confidence for r in reviews) / total if total else 0

        pos_text = " ".join([r.text for r in pos_reviews[:100]])
        neg_text = " ".join([r.text for r in neg_reviews[:100]])
        
        return jsonify({
            'summary': {
                'total': total,
                'positive': len(pos_reviews),
                'neutral': len(neu_reviews),
                'negative': len(neg_reviews),
                'avg_confidence': avg_conf
            },
            'recent_reviews': [r.to_dict() for r in reviews[:50]],
            'wordclouds': {
                'positive': generate_wordcloud(pos_text),
                'negative': generate_wordcloud(neg_text)
            }
        })
    except Exception as e:
        print(f"Error in dashboard data: {e}")
        return jsonify({'error': 'Gagal memuat data dashboard.'}), 500

@app.route('/api/clear_history', methods=['DELETE'])
def clear_history():
    try:
        num_rows = db.session.query(Review).delete()
        db.session.commit()
        return jsonify({'message': f'Deleted {num_rows} reviews.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

def generate_wordcloud(text):
    if not text or not text.strip() or len(text.strip()) < 3:
        return None
    
    try:
        wc = WordCloud(width=800, height=400, background_color='white', colormap='viridis')
        wordcloud_img = wc.generate(text).to_image()
        
        img_buffer = io.BytesIO()
        wordcloud_img.save(img_buffer, format='PNG')
        img_buffer.seek(0)
        return base64.b64encode(img_buffer.getvalue()).decode('utf-8')
    except Exception as e:
        print(f"Wordcloud generation error: {e}")
        return None

if __name__ == '__main__':
    app.run(debug=True)
