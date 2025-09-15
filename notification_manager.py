import asyncio
from typing import Optional
from models import NotificationType, NotificationPreferences
from notification_service import NotificationService
from email_service import EmailService
from websocket_handler import WebSocketHandler
from repository import NotificationRepository

class NotificationManager:
    def __init__(self, repository: NotificationRepository, email_service: EmailService, 
                 websocket_handler: WebSocketHandler):
        self.service = NotificationService(repository)
        self.repository = repository
        self.email_service = email_service
        self.websocket_handler = websocket_handler
    
    async def send_notification(self, user_id: str, notification_type: NotificationType,
                              title: str, message: str, data: dict = None):
        """Send notification via all enabled channels"""
        # Create notification
        notification = self.service.create_notification(
            user_id, notification_type, title, message, data
        )
        
        # Check user preferences
        delivery_methods = self.service.should_send_notification(user_id, notification_type)
        
        # Send real-time notification
        if delivery_methods['realtime']:
            await self.websocket_handler.send_notification(user_id, notification)
        
        # Send email notification
        if delivery_methods['email']:
            user = self.repository.get_user(user_id)
            if user:
                self.email_service.send_notification_email(user, notification)
        
        return notification
    
    def update_preferences(self, user_id: str, preferences: NotificationPreferences):
        """Update user notification preferences"""
        self.repository.save_user_preferences(user_id, preferences)
    
    def get_preferences(self, user_id: str) -> NotificationPreferences:
        """Get user notification preferences"""
        return self.repository.get_user_preferences(user_id)