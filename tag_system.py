from typing import List, Dict
from models import Category, Tag

class TagSystem:
    def __init__(self):
        # Predefined tags for each category
        self.category_tags = {
            Category.TECH: [
                "programming", "ai", "machine-learning", "web-development", 
                "mobile", "cybersecurity", "cloud", "database", "api", "devops"
            ],
            Category.BUSINESS: [
                "strategy", "marketing", "finance", "management", "startup",
                "sales", "operations", "leadership", "analytics", "consulting"
            ],
            Category.CREATIVE: [
                "writing", "design", "art", "music", "photography", "video",
                "storytelling", "brainstorming", "innovation", "content-creation"
            ],
            Category.NEWS: [
                "politics", "economics", "world-events", "breaking-news",
                "analysis", "reporting", "current-affairs", "journalism"
            ],
            Category.ENTERTAINMENT: [
                "movies", "tv-shows", "games", "sports", "celebrities",
                "music", "books", "humor", "pop-culture", "reviews"
            ],
            Category.EDUCATIONAL: [
                "learning", "teaching", "research", "academic", "tutorial",
                "explanation", "study", "knowledge", "training", "curriculum"
            ]
        }
    
    def extract_tags(self, prompt: str, category: Category, confidence: float) -> List[Tag]:
        """Extract relevant tags from prompt based on category."""
        if not prompt or category not in self.category_tags:
            return []
        
        prompt_lower = prompt.lower()
        relevant_tags = []
        
        for tag_name in self.category_tags[category]:
            # Simple keyword matching - could be enhanced with NLP
            if tag_name.replace("-", " ") in prompt_lower or tag_name in prompt_lower:
                tag_confidence = min(confidence * 0.9, 0.95)  # Slightly lower than category confidence
                relevant_tags.append(Tag(tag_name, tag_confidence, category))
        
        # Sort by confidence and return top 5
        relevant_tags.sort(key=lambda x: x.confidence, reverse=True)
        return relevant_tags[:5]
    
    def get_available_tags(self, category: Category) -> List[str]:
        """Get all available tags for a category."""
        return self.category_tags.get(category, [])