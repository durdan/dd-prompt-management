from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Optional, Dict, Any
import uuid

class NotificationType(Enum):
    COMMENT_REPLY = "comment_reply"
    MENTION = "mention"
    PROMPT_INTERACTION = "prompt_interaction"

@dataclass
class User:
    id: str
    email: str
    username: str

@dataclass
class NotificationPreferences:
    email_enabled: bool = True
    realtime_enabled: bool = True
    types: Dict[NotificationType, bool] = field(default_factory=lambda: {
        NotificationType.COMMENT_REPLY: True,
        NotificationType.MENTION: True,
        NotificationType.PROMPT_INTERACTION: True
    })

@dataclass
class Notification:
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str = ""
    type: NotificationType = NotificationType.COMMENT_REPLY
    title: str = ""
    message: str = ""
    data: Dict[str, Any] = field(default_factory=dict)
    read: bool = False
    created_at: datetime = field(default_factory=datetime.now)
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            'id': self.id,
            'user_id': self.user_id,
            'type': self.type.value,
            'title': self.title,
            'message': self.message,
            'data': self.data,
            'read': self.read,
            'created_at': self.created_at.isoformat()
        }