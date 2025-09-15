from dataclasses import dataclass, field
from typing import List, Set, Optional
from datetime import datetime
from enum import Enum

class PrivacyLevel(Enum):
    PUBLIC = "public"
    FRIENDS = "friends"
    PRIVATE = "private"

@dataclass
class User:
    id: str
    username: str
    email: str
    display_name: str
    bio: Optional[str] = None
    interests: List[str] = field(default_factory=list)
    created_at: datetime = field(default_factory=datetime.now)
    is_active: bool = True
    privacy_settings: dict = field(default_factory=lambda: {
        "profile": PrivacyLevel.PUBLIC.value,
        "activity": PrivacyLevel.FRIENDS.value,
        "followers": PrivacyLevel.PUBLIC.value
    })