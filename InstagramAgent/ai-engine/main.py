from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
import openai
from content_generator import ContentGenerator
from image_generator import ImageGenerator

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize OpenAI
openai.api_key = os.getenv('OPENAI_API_KEY')

# Initialize generators
content_generator = ContentGenerator()
image_generator = ImageGenerator()

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})

@app.route('/generate-content', methods=['POST'])
def generate_content():
    try:
        data = request.json
        niche = data.get('niche')
        content_type = data.get('type', 'post')
        account_id = data.get('accountId')

        if not niche:
            return jsonify({'success': False, 'error': 'Niche is required'}), 400

        # Generate caption
        caption = content_generator.generate_caption(niche, content_type)
        
        # Generate hashtags
        hashtags = content_generator.generate_hashtags(niche)
        
        # Generate image (if enabled)
        image_url = None
        if os.getenv('IMAGE_GENERATION_ENABLED', 'true').lower() == 'true':
            image_url = image_generator.generate_image(niche, content_type)

        return jsonify({
            'success': True,
            'content': {
                'caption': caption,
                'hashtags': hashtags,
                'imageUrl': image_url
            }
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/generate-caption', methods=['POST'])
def generate_caption():
    try:
        data = request.json
        niche = data.get('niche')
        content_type = data.get('type', 'post')
        prompt = data.get('prompt')

        caption = content_generator.generate_caption(niche, content_type, prompt)
        
        return jsonify({
            'success': True,
            'caption': caption
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/generate-hashtags', methods=['POST'])
def generate_hashtags():
    try:
        data = request.json
        niche = data.get('niche')
        count = data.get('count', 10)

        hashtags = content_generator.generate_hashtags(niche, count)
        
        return jsonify({
            'success': True,
            'hashtags': hashtags
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)

