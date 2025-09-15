from dataclasses import dataclass
from datetime import datetime

@dataclass
class Follow:
    follower_id: str
    following_id: str
    created_at: datetime = datetime.now()
    is_mutual: bool = False