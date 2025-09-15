from typing import Dict, List
from models.user import User, PrivacyLevel
from models.activity import Activity
from services.follow_service import FollowService

class PrivacyService:
    def __init__(self, follow_service: FollowService):
        self.follow_service = follow_service
        self.users = {}  # user_id -> User
    
    def add_user(self, user: User):
        """Add user to privacy service"""
        self.users[user.id] = user
    
    def update_privacy_settings(self, user_id: str, settings: Dict[str, str]) -> bool:
        """Update user privacy settings"""
        if user_id not in self.users:
            return False
        
        valid_levels = {level.value for level in PrivacyLevel}
        for key, value in settings.items():
            if value not in valid_levels:
                raise ValueError(f"Invalid privacy level: {value}")
        
        self.users[user_id].privacy_settings.update(settings)
        return True
    
    def can_view_profile(self, viewer_id: str, target_user_id: str) -> bool:
        """Check if viewer can see target user's profile"""
        if viewer_id == target_user_id:
            return True
        
        target_user = self.users.get(target_user_id)
        if not target_user:
            return False
        
        privacy_level = target_user.privacy_settings.get("profile", "public")
        
        if privacy_level == PrivacyLevel.PUBLIC.value:
            return True
        elif privacy_level == PrivacyLevel.FRIENDS.value:
            return self.follow_service.is_following(target_user_id, viewer_id)
        else:  # PRIVATE
            return False
    
    def can_view_activity(self, viewer_id: str, activity: Activity) -> bool:
        """Check if viewer can see an activity"""
        if viewer_id == activity.user_id:
            return True
        
        if activity.privacy_level == PrivacyLevel.PUBLIC.value:
            return True
        elif activity.privacy_level == PrivacyLevel.FRIENDS.value:
            return self.follow_service.is_following(activity.user_id, viewer_id)
        else:  # PRIVATE
            return False
    
    def can_view_followers(self, viewer_id: str, target_user_id: str) -> bool:
        """Check if viewer can see target user's followers"""
        if viewer_id == target_user_id:
            return True
        
        target_user = self.users.get(target_user_id)
        if not target_user:
            return False
        
        privacy_level = target_user.privacy_settings.get("followers", "public")
        
        if privacy_level == PrivacyLevel.PUBLIC.value:
            return True
        elif privacy_level == PrivacyLevel.FRIENDS.value:
            return self.follow_service.is_following(target_user_id, viewer_id)
        else:  # PRIVATE
            return False
    
    def filter_users_by_privacy(self, viewer_id: str, user_ids: List[str]) -> List[str]:
        """Filter list of users based on privacy settings"""
        visible_users = []
        for user_id in user_ids:
            if self.can_view_profile(viewer_id, user_id):
                visible_users.append(user_id)
        return visible_users