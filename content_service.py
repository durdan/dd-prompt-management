from typing import List, Dict, Any
import logging
from concurrent.futures import ThreadPoolExecutor, as_completed
from models import TrendingContent
from api_clients import TwitterClient, RedditClient, GoogleNewsClient, APIError
from rate_limiter import RateLimiter
from config import APIConfig

logger = logging.getLogger(__name__)

class ContentFetcherService:
    def __init__(self, config: APIConfig):
        self.rate_limiter = RateLimiter()
        self.clients = {}
        
        # Initialize clients that have valid config
        try:
            self.clients['twitter'] = TwitterClient(config, self.rate_limiter)
        except APIError as e:
            logger.warning(f"Twitter client not available: {e}")
        
        try:
            self.clients['reddit'] = RedditClient(config, self.rate_limiter)
        except APIError as e:
            logger.warning(f"Reddit client not available: {e}")
        
        self.clients['google_news'] = GoogleNewsClient(self.rate_limiter)
    
    def fetch_all_trending(self, limit_per_source: int = 10) -> Dict[str, List[TrendingContent]]:
        """Fetch trending content from all available sources concurrently"""
        results = {}
        
        with ThreadPoolExecutor(max_workers=3) as executor:
            future_to_source = {}
            
            for source, client in self.clients.items():
                future = executor.submit(self._safe_fetch, client, limit_per_source)
                future_to_source[future] = source
            
            for future in as_completed(future_to_source):
                source = future_to_source[future]
                try:
                    results[source] = future.result()
                except Exception as e:
                    logger.error(f"Failed to fetch from {source}: {e}")
                    results[source] = []
        
        return results
    
    def _safe_fetch(self, client, limit: int) -> List[TrendingContent]:
        """Safely fetch content with error handling"""
        try:
            return client.fetch_trending(limit)
        except Exception as e:
            logger.error(f"Error fetching from {client.__class__.__name__}: {e}")
            return []
    
    def fetch_from_source(self, source: str, limit: int = 10) -> List[TrendingContent]:
        """Fetch trending content from a specific source"""
        if source not in self.clients:
            raise ValueError(f"Source '{source}' not available or configured")
        
        return self.clients[source].fetch_trending(limit)