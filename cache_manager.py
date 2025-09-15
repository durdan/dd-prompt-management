import hashlib
import json
from typing import Optional, Dict, Any
from datetime import datetime, timedelta

class CacheManager:
    def __init__(self, ttl_hours: int = 24):
        self._cache: Dict[str, Dict[str, Any]] = {}
        self.ttl_hours = ttl_hours
        self.hits = 0
        self.misses = 0
    
    def _generate_key(self, prompt: str) -> str:
        """Generate cache key from prompt text."""
        return hashlib.md5(prompt.lower().strip().encode()).hexdigest()
    
    def get(self, prompt: str) -> Optional[Dict[str, Any]]:
        """Retrieve cached categorization result."""
        key = self._generate_key(prompt)
        
        if key not in self._cache:
            self.misses += 1
            return None
        
        entry = self._cache[key]
        if self._is_expired(entry['timestamp']):
            del self._cache[key]
            self.misses += 1
            return None
        
        self.hits += 1
        return entry['data']
    
    def set(self, prompt: str, data: Dict[str, Any]) -> None:
        """Cache categorization result."""
        key = self._generate_key(prompt)
        self._cache[key] = {
            'data': data,
            'timestamp': datetime.now()
        }
    
    def _is_expired(self, timestamp: datetime) -> bool:
        """Check if cache entry is expired."""
        return datetime.now() - timestamp > timedelta(hours=self.ttl_hours)
    
    def get_hit_rate(self) -> float:
        """Calculate cache hit rate."""
        total = self.hits + self.misses
        return self.hits / total if total > 0 else 0.0
    
    def clear_expired(self) -> int:
        """Remove expired entries and return count removed."""
        expired_keys = [
            key for key, entry in self._cache.items()
            if self._is_expired(entry['timestamp'])
        ]
        
        for key in expired_keys:
            del self._cache[key]
        
        return len(expired_keys)