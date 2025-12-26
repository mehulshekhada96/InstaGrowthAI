import openai
import os
import random

class ContentGenerator:
    def __init__(self):
        self.openai_api_key = os.getenv('OPENAI_API_KEY')
        openai.api_key = self.openai_api_key

    def generate_caption(self, niche, content_type='post', custom_prompt=None):
        """Generate Instagram caption using OpenAI"""
        
        if custom_prompt:
            prompt = custom_prompt
        else:
            prompt = self._build_prompt(niche, content_type)

        try:
            response = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert Instagram content creator. Create engaging, authentic captions that resonate with the target audience."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                max_tokens=200,
                temperature=0.8
            )

            caption = response.choices[0].message.content.strip()
            return caption
        except Exception as e:
            # Fallback to template-based generation
            return self._generate_fallback_caption(niche, content_type)

    def _build_prompt(self, niche, content_type):
        """Build prompt for OpenAI based on niche and content type"""
        
        content_type_descriptions = {
            'post': 'a regular Instagram post',
            'story': 'an Instagram story',
            'reel': 'an Instagram reel'
        }

        prompt = f"""Create an engaging Instagram caption for {content_type_descriptions.get(content_type, 'a post')} in the {niche} niche.

Requirements:
- Engaging and authentic tone
- Include a call-to-action
- Use emojis appropriately
- Keep it concise (under 200 words)
- Make it relatable to the {niche} audience

Caption:"""
        
        return prompt

    def _generate_fallback_caption(self, niche, content_type):
        """Fallback caption generation if AI fails"""
        templates = {
            'post': [
                f"Exciting content in the {niche} world! 🚀",
                f"Sharing my latest {niche} insights with you all! 💡",
                f"Another day, another {niche} adventure! ✨"
            ],
            'story': [
                f"Behind the scenes in {niche}! 📸",
                f"Quick {niche} update! 👆",
                f"Check this out! 👀"
            ],
            'reel': [
                f"Watch this {niche} tip! 🎬",
                f"You need to see this! 👇",
                f"Game changer in {niche}! 🔥"
            ]
        }
        
        return random.choice(templates.get(content_type, templates['post']))

    def generate_hashtags(self, niche, count=10):
        """Generate relevant hashtags for the niche"""
        
        # Common hashtags by niche (simplified - in production, use AI)
        niche_hashtags = {
            'fitness': ['#fitness', '#workout', '#gym', '#health', '#fitlife', '#training', '#motivation', '#fitnessmotivation', '#gymlife', '#healthylifestyle'],
            'food': ['#food', '#foodie', '#foodporn', '#instafood', '#delicious', '#foodstagram', '#foodblogger', '#yummy', '#foodlover', '#foodphotography'],
            'travel': ['#travel', '#wanderlust', '#travelgram', '#travelphotography', '#adventure', '#explore', '#travelblogger', '#instatravel', '#traveltheworld', '#traveling'],
            'fashion': ['#fashion', '#style', '#ootd', '#fashionista', '#fashionblogger', '#styleinspo', '#fashionstyle', '#outfit', '#fashionable', '#streetstyle'],
            'tech': ['#tech', '#technology', '#innovation', '#gadgets', '#techie', '#technews', '#techlover', '#innovation', '#digital', '#techworld']
        }

        # Get niche-specific hashtags
        base_hashtags = niche_hashtags.get(niche.lower(), ['#instagood', '#photooftheday', '#beautiful', '#instadaily', '#picoftheday'])
        
        # Add niche-specific variations
        niche_tag = f"#{niche.lower().replace(' ', '')}"
        if niche_tag not in base_hashtags:
            base_hashtags.insert(0, niche_tag)

        # Return requested count
        return base_hashtags[:count]

