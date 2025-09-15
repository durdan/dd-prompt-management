from dataclasses import dataclass
from datetime import datetime
from enum import Enum
from typing import Optional, Dict, Any

class ActivityType(Enum):
    POST = "post"
    LIKE = "like"
    COMMENT = "comment"
    SHARE = "share"
    FOLLOW = "follow"
    JOIN = "join"

@dataclass
class Activity:
    id: str
    user_id: str
    activity_type: ActivityType
    content: str
    metadata: Dict[str, Any]
    created_at: datetime = datetime.now()
    privacy_level: str = "friends"
    engagement_score: float = 0.0