from typing import List, Optional, Dict
from models import Notification, NotificationPreferences, User
from datetime import datetime

class NotificationRepository:
    def __init__(self):
        self._notifications: Dict[str, Notification] = {}
        self._user_preferences: Dict[str, NotificationPreferences] = {}
        self._users: Dict[str, User] = {}
    
    def save_notification(self, notification: Notification) -> Notification:
        self._notifications[notification.id] = notification
        return notification
    
    def get_notifications_for_user(self, user_id: str, limit: int = 50) -> List[Notification]:
        user_notifications = [
            n for n in self._notifications.values() 
            if n.user_id == user_id
        ]
        return sorted(user_notifications, key=lambda x: x.created_at, reverse=True)[:limit]
    
    def get_notification(self, notification_id: str) -> Optional[Notification]:
        return self._notifications.get(notification_id)
    
    def mark_as_read(self, notification_id: str) -> bool:
        notification = self._notifications.get(notification_id)
        if notification:
            notification.read = True
            return True
        return False
    
    def get_unread_count(self, user_id: str) -> int:
        return len([
            n for n in self._notifications.values()
            if n.user_id == user_id and not n.read
        ])
    
    def save_user_preferences(self, user_id: str, preferences: NotificationPreferences):
        self._user_preferences[user_id] = preferences
    
    def get_user_preferences(self, user_id: str) -> NotificationPreferences:
        return self._user_preferences.get(user_id, NotificationPreferences())
    
    def save_user(self, user: User):
        self._users[user.id] = user
    
    def get_user(self, user_id: str) -> Optional[User]:
        return self._users.get(user_id)