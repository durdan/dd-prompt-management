from typing import List, Optional
from models import Notification, NotificationType, NotificationPreferences
from repository import NotificationRepository

class NotificationService:
    def __init__(self, repository: NotificationRepository):
        self.repository = repository
    
    def create_notification(self, user_id: str, notification_type: NotificationType, 
                          title: str, message: str, data: dict = None) -> Notification:
        """Create a new notification"""
        if not user_id or not title:
            raise ValueError("user_id and title are required")
        
        notification = Notification(
            user_id=user_id,
            type=notification_type,
            title=title,
            message=message,
            data=data or {}
        )
        
        return self.repository.save_notification(notification)
    
    def get_user_notifications(self, user_id: str, limit: int = 50) -> List[Notification]:
        """Get notifications for a user"""
        if not user_id:
            raise ValueError("user_id is required")
        
        return self.repository.get_notifications_for_user(user_id, limit)
    
    def mark_as_read(self, notification_id: str, user_id: str) -> bool:
        """Mark notification as read (with user ownership check)"""
        notification = self.repository.get_notification(notification_id)
        if not notification:
            return False
        
        if notification.user_id != user_id:
            raise ValueError("Cannot mark another user's notification as read")
        
        return self.repository.mark_as_read(notification_id)
    
    def get_unread_count(self, user_id: str) -> int:
        """Get count of unread notifications for user"""
        if not user_id:
            raise ValueError("user_id is required")
        
        return self.repository.get_unread_count(user_id)
    
    def should_send_notification(self, user_id: str, notification_type: NotificationType) -> dict:
        """Check user preferences to determine delivery methods"""
        preferences = self.repository.get_user_preferences(user_id)
        
        type_enabled = preferences.types.get(notification_type, True)
        if not type_enabled:
            return {'email': False, 'realtime': False}
        
        return {
            'email': preferences.email_enabled,
            'realtime': preferences.realtime_enabled
        }