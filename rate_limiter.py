import time
from collections import defaultdict, deque
from typing import Dict

class RateLimiter:
    def __init__(self):
        self._requests: Dict[str, deque] = defaultdict(deque)
    
    def can_make_request(self, key: str, max_requests: int, window_seconds: int = 60) -> bool:
        now = time.time()
        requests = self._requests[key]
        
        # Remove old requests outside the window
        while requests and requests[0] <= now - window_seconds:
            requests.popleft()
        
        return len(requests) < max_requests
    
    def record_request(self, key: str):
        self._requests[key].append(time.time())
    
    def wait_if_needed(self, key: str, max_requests: int, window_seconds: int = 60):
        if not self.can_make_request(key, max_requests, window_seconds):
            # Calculate wait time
            oldest_request = self._requests[key][0]
            wait_time = window_seconds - (time.time() - oldest_request) + 1
            if wait_time > 0:
                time.sleep(wait_time)