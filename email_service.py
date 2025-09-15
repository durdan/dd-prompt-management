from typing import List
from models import User, Notification
import logging

logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self, smtp_config: dict = None):
        self.smtp_config = smtp_config or {}
        self.sent_emails = []  # For testing
    
    def send_notification_email(self, user: User, notification: Notification) -> bool:
        """Send email notification to user"""
        try:
            email_content = self._format_email(notification)
            
            # Simulate email sending
            email_data = {
                'to': user.email,
                'subject': notification.title,
                'body': email_content,
                'notification_id': notification.id
            }
            
            self.sent_emails.append(email_data)
            logger.info(f"Email sent to {user.email} for notification {notification.id}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send email to {user.email}: {e}")
            return False
    
    def _format_email(self, notification: Notification) -> str:
        """Format notification as email content"""
        return f"""
        {notification.title}
        
        {notification.message}
        
        ---
        This is an automated notification. Please do not reply to this email.
        """