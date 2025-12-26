import openai
import os
import requests
from PIL import Image
import io

class ImageGenerator:
    def __init__(self):
        self.openai_api_key = os.getenv('OPENAI_API_KEY')
        openai.api_key = self.openai_api_key

    def generate_image(self, niche, content_type='post'):
        """Generate image using DALL-E or return placeholder"""
        
        try:
            prompt = self._build_image_prompt(niche, content_type)
            
            response = openai.Image.create(
                prompt=prompt,
                n=1,
                size="1024x1024"
            )

            image_url = response['data'][0]['url']
            return image_url
        except Exception as e:
            print(f"Image generation failed: {e}")
            # Return placeholder or use stock image service
            return self._get_placeholder_image(niche)

    def _build_image_prompt(self, niche, content_type):
        """Build prompt for image generation"""
        
        prompts = {
            'post': f"High-quality, professional Instagram post image related to {niche}, modern, clean, engaging, social media style",
            'story': f"Vertical Instagram story image related to {niche}, vibrant colors, modern design",
            'reel': f"Instagram reel thumbnail related to {niche}, eye-catching, bold design"
        }
        
        return prompts.get(content_type, prompts['post'])

    def _get_placeholder_image(self, niche):
        """Return placeholder image URL"""
        # In production, use a stock image service or return a default image
        return f"https://via.placeholder.com/1080x1080?text={niche.replace(' ', '+')}"

