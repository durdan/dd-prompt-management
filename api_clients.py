import requests
import feedparser
from datetime import datetime
from typing import List, Dict, Any, Optional
from models import TrendingContent
from rate_limiter import RateLimiter
from config import APIConfig, RateLimitConfig

class APIError(Exception):
    pass

class BaseAPIClient:
    def __init__(self, rate_limiter: RateLimiter):
        self.rate_limiter = rate_limiter
        self.session = requests.Session()

class TwitterClient(BaseAPIClient):
    def __init__(self, config: APIConfig, rate_limiter: RateLimiter):
        super().__init__(rate_limiter)
        if not config.twitter_bearer_token:
            raise APIError("Twitter Bearer Token is required")
        
        self.session.headers.update({
            'Authorization': f'Bearer {config.twitter_bearer_token}',
            'Content-Type': 'application/json'
        })
        self.base_url = 'https://api.twitter.com/2'
    
    def fetch_trending(self, limit: int = 10) -> List[TrendingContent]:
        self.rate_limiter.wait_if_needed('twitter', RateLimitConfig.twitter_requests_per_minute)
        
        try:
            # Using Twitter API v2 trends endpoint
            url = f"{self.base_url}/trends/by/woeid/1"  # Worldwide trends
            params = {'tweet.fields': 'created_at,public_metrics', 'max_results': limit}
            
            response = self.session.get(url, params=params)
            response.raise_for_status()
            
            self.rate_limiter.record_request('twitter')
            return self._parse_twitter_response(response.json())
            
        except requests.RequestException as e:
            raise APIError(f"Twitter API error: {e}")
    
    def _parse_twitter_response(self, data: Dict[str, Any]) -> List[TrendingContent]:
        contents = []
        trends = data.get('data', [])
        
        for trend in trends:
            content = TrendingContent(
                id=f"twitter_{trend.get('name', '').replace('#', '').replace(' ', '_')}",
                title=trend.get('name', ''),
                content=f"Trending topic: {trend.get('name', '')}",
                source='twitter',
                created_at=datetime.now(),
                metadata={
                    'tweet_volume': trend.get('tweet_volume'),
                    'trend_type': 'hashtag' if trend.get('name', '').startswith('#') else 'topic'
                },
                url=trend.get('url')
            )
            contents.append(content)
        
        return contents

class RedditClient(BaseAPIClient):
    def __init__(self, config: APIConfig, rate_limiter: RateLimiter):
        super().__init__(rate_limiter)
        self.config = config
        self.base_url = 'https://www.reddit.com'
        self._access_token = None
    
    def _get_access_token(self):
        if not self.config.reddit_client_id or not self.config.reddit_client_secret:
            raise APIError("Reddit credentials are required")
        
        self.rate_limiter.wait_if_needed('reddit', RateLimitConfig.reddit_requests_per_minute)
        
        auth = requests.auth.HTTPBasicAuth(self.config.reddit_client_id, self.config.reddit_client_secret)
        data = {'grant_type': 'client_credentials'}
        headers = {'User-Agent': self.config.reddit_user_agent}
        
        response = requests.post('https://www.reddit.com/api/v1/access_token',
                               auth=auth, data=data, headers=headers)
        response.raise_for_status()
        
        self.rate_limiter.record_request('reddit')
        self._access_token = response.json()['access_token']
        self.session.headers.update({
            'Authorization': f'Bearer {self._access_token}',
            'User-Agent': self.config.reddit_user_agent
        })
    
    def fetch_trending(self, limit: int = 10) -> List[TrendingContent]:
        if not self._access_token:
            self._get_access_token()
        
        self.rate_limiter.wait_if_needed('reddit', RateLimitConfig.reddit_requests_per_minute)
        
        try:
            url = f"{self.base_url}/hot.json"
            params = {'limit': limit}
            
            response = self.session.get(url, params=params)
            response.raise_for_status()
            
            self.rate_limiter.record_request('reddit')
            return self._parse_reddit_response(response.json())
            
        except requests.RequestException as e:
            raise APIError(f"Reddit API error: {e}")
    
    def _parse_reddit_response(self, data: Dict[str, Any]) -> List[TrendingContent]:
        contents = []
        posts = data.get('data', {}).get('children', [])
        
        for post_data in posts:
            post = post_data.get('data', {})
            content = TrendingContent(
                id=f"reddit_{post.get('id')}",
                title=post.get('title', ''),
                content=post.get('selftext', '') or post.get('title', ''),
                source='reddit',
                created_at=datetime.fromtimestamp(post.get('created_utc', 0)),
                metadata={
                    'subreddit': post.get('subreddit'),
                    'score': post.get('score'),
                    'num_comments': post.get('num_comments'),
                    'author': post.get('author')
                },
                url=f"https://reddit.com{post.get('permalink', '')}"
            )
            contents.append(content)
        
        return contents

class GoogleNewsClient(BaseAPIClient):
    def __init__(self, rate_limiter: RateLimiter):
        super().__init__(rate_limiter)
        self.rss_url = 'https://news.google.com/rss?topic=h&hl=en-US&gl=US&ceid=US:en'
    
    def fetch_trending(self, limit: int = 10) -> List[TrendingContent]:
        self.rate_limiter.wait_if_needed('google', RateLimitConfig.google_requests_per_minute)
        
        try:
            response = self.session.get(self.rss_url)
            response.raise_for_status()
            
            self.rate_limiter.record_request('google')
            return self._parse_rss_response(response.text, limit)
            
        except requests.RequestException as e:
            raise APIError(f"Google News API error: {e}")
    
    def _parse_rss_response(self, rss_content: str, limit: int) -> List[TrendingContent]:
        contents = []
        feed = feedparser.parse(rss_content)
        
        for entry in feed.entries[:limit]:
            content = TrendingContent(
                id=f"google_news_{hash(entry.link)}",
                title=entry.title,
                content=entry.get('summary', entry.title),
                source='google_news',
                created_at=datetime(*entry.published_parsed[:6]) if hasattr(entry, 'published_parsed') else datetime.now(),
                metadata={
                    'source_name': entry.get('source', {}).get('title', 'Unknown'),
                    'category': 'news'
                },
                url=entry.link
            )
            contents.append(content)
        
        return contents