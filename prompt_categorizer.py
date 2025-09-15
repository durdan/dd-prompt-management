import openai
import json
from typing import Dict, Any, Optional
from datetime import datetime
from models import Category, CategorizedPrompt
from cache_manager import CacheManager
from tag_system import TagSystem

class PromptCategorizer:
    def __init__(self, api_key: str, model: str = "gpt-3.5-turbo"):
        self.client = openai.OpenAI(api_key=api_key)
        self.model = model
        self.cache_manager = CacheManager()
        self.tag_system = TagSystem()
        self.request_count = 0
        self.total_response_time = 0.0
    
    def categorize(self, prompt: str) -> CategorizedPrompt:
        """Categorize a prompt using OpenAI API with caching."""
        if not prompt or not prompt.strip():
            raise ValueError("Prompt cannot be empty")
        
        # Check cache first
        cached_result = self.cache_manager.get(prompt)
        if cached_result:
            return self._build_categorized_prompt(prompt, cached_result, cached=True)
        
        # Call OpenAI API
        start_time = datetime.now()
        api_result = self._call_openai_api(prompt)
        end_time = datetime.now()
        
        # Track metrics
        self.request_count += 1
        self.total_response_time += (end_time - start_time).total_seconds()
        
        # Cache result
        self.cache_manager.set(prompt, api_result)
        
        return self._build_categorized_prompt(prompt, api_result, cached=False)
    
    def _call_openai_api(self, prompt: str) -> Dict[str, Any]:
        """Make API call to OpenAI for categorization."""
        system_prompt = """
        Categorize the given prompt into one of these categories: Tech, Business, Creative, News, Entertainment, Educational.
        
        Respond with JSON in this exact format:
        {
            "category": "CategoryName",
            "confidence": 0.85
        }
        
        Choose the most appropriate category and provide a confidence score between 0.0 and 1.0.
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.1,
                max_tokens=100
            )
            
            content = response.choices[0].message.content.strip()
            return json.loads(content)
            
        except json.JSONDecodeError as e:
            raise ValueError(f"Invalid JSON response from OpenAI: {e}")
        except Exception as e:
            raise RuntimeError(f"OpenAI API error: {e}")
    
    def _build_categorized_prompt(self, prompt: str, api_result: Dict[str, Any], cached: bool) -> CategorizedPrompt:
        """Build CategorizedPrompt from API result."""
        try:
            category = Category(api_result["category"])
            confidence = float(api_result["confidence"])
            
            if not 0.0 <= confidence <= 1.0:
                raise ValueError("Confidence must be between 0.0 and 1.0")
            
        except (KeyError, ValueError) as e:
            raise ValueError(f"Invalid API response format: {e}")
        
        # Extract tags
        tags = self.tag_system.extract_tags(prompt, category, confidence)
        
        return CategorizedPrompt(
            text=prompt,
            primary_category=category,
            confidence=confidence,
            tags=tags,
            timestamp=datetime.now(),
            cached=cached
        )
    
    def get_metrics(self) -> Dict[str, Any]:
        """Get current performance metrics."""
        avg_response_time = (
            self.total_response_time / self.request_count 
            if self.request_count > 0 else 0.0
        )
        
        return {
            "total_requests": self.request_count,
            "cache_hit_rate": self.cache_manager.get_hit_rate(),
            "avg_response_time": avg_response_time,
            "cache_entries": len(self.cache_manager._cache)
        }