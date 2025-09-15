from typing import List, Dict, Set
from models.activity import Activity, ActivityType
from models.user import User, PrivacyLevel
from services.follow_service import FollowService
from services.privacy_service import PrivacyService
from datetime import datetime, timedelta
import uuid

class ActivityService:
    def __init__(self, follow_service: FollowService, privacy_service: PrivacyService):
        self.activities = []  # List of Activity objects
        self.follow_service = follow_service
        self.privacy_service = privacy_service
    
    def create_activity(self, user_id: str, activity_type: ActivityType, 
                       content: str, metadata: Dict = None, 
                       privacy_level: str = "friends") -> Activity:
        """Create a new activity"""
        activity = Activity(
            id=str(uuid.uuid4()),
            user_id=user_id,
            activity_type=activity_type,
            content=content,
            metadata=metadata or {},
            privacy_level=privacy_level
        )
        
        self.activities.append(activity)
        return activity
    
    def get_user_feed(self, user_id: str, limit: int = 50) -> List[Activity]:
        """Get personalized activity feed for a user"""
        following = self.follow_service.get_following(user_id)
        following.add(user_id)  # Include own activities
        
        # Get activities from followed users
        relevant_activities = [
            activity for activity in self.activities
            if activity.user_id in following
        ]
        
        # Filter by privacy
        filtered_activities = []
        for activity in relevant_activities:
            if self.privacy_service.can_view_activity(user_id, activity):
                filtered_activities.append(activity)
        
        # Sort by engagement score and recency
        filtered_activities.sort(
            key=lambda a: (a.engagement_score, a.created_at),
            reverse=True
        )
        
        return filtered_activities[:limit]
    
    def get_user_activities(self, user_id: str, viewer_id: str = None, 
                           limit: int = 20) -> List[Activity]:
        """Get activities for a specific user"""
        user_activities = [
            activity for activity in self.activities
            if activity.user_id == user_id
        ]
        
        # Filter by privacy if viewer is different
        if viewer_id and viewer_id != user_id:
            user_activities = [
                activity for activity in user_activities
                if self.privacy_service.can_view_activity(viewer_id, activity)
            ]
        
        user_activities.sort(key=lambda a: a.created_at, reverse=True)
        return user_activities[:limit]
    
    def get_trending_activities(self, hours: int = 24, limit: int = 20) -> List[Activity]:
        """Get trending activities based on engagement"""
        cutoff_time = datetime.now() - timedelta(hours=hours)
        
        recent_activities = [
            activity for activity in self.activities
            if activity.created_at >= cutoff_time and 
               activity.privacy_level == PrivacyLevel.PUBLIC.value
        ]
        
        recent_activities.sort(key=lambda a: a.engagement_score, reverse=True)
        return recent_activities[:limit]
    
    def update_engagement_score(self, activity_id: str, score_delta: float):
        """Update engagement score for an activity"""
        for activity in self.activities:
            if activity.id == activity_id:
                activity.engagement_score += score_delta
                break