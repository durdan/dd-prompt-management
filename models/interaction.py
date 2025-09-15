from dataclasses import dataclass
from datetime import datetime
from enum import Enum

class InteractionType(Enum):
    VIEW = "view"
    LIKE = "like"
    COMMENT = "comment"
    SHARE = "share"
    CLICK = "click"

@dataclass
class Interaction:
    id: str
    user_id: str
    target_id: str  # post, user, etc.
    target_type: str  # "post", "user", "comment"
    interaction_type: InteractionType
    created_at: datetime = datetime.now()
    metadata: dict = None