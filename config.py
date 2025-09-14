import os
from dataclasses import dataclass
from typing import Optional

@dataclass
class APIConfig:
    twitter_bearer_token: Optional[str] = None
    reddit_client_id: Optional[str] = None
    reddit_client_secret: Optional[str] = None
    reddit_user_agent: str = "TrendingContentBot/1.0"
    
    def __post_init__(self):
        self.twitter_bearer_token = os.getenv('TWITTER_BEARER_TOKEN')
        self.reddit_client_id = os.getenv('REDDIT_CLIENT_ID')
        self.reddit_client_secret = os.getenv('REDDIT_CLIENT_SECRET')

@dataclass
class RateLimitConfig:
    twitter_requests_per_minute: int = 75
    reddit_requests_per_minute: int = 60
    google_requests_per_minute: int = 100