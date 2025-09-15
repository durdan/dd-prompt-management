from typing import List, Set, Optional
from models.user import User
from models.follow import Follow
from datetime import datetime

class FollowService:
    def __init__(self):
        self.follows = {}  # follower_id -> set of following_ids
        self.followers = {}  # user_id -> set of follower_ids
        self.follow_records = []  # List of Follow objects
    
    def follow_user(self, follower_id: str, following_id: str) -> bool:
        """Follow a user and update mutual following status"""
        if follower_id == following_id:
            raise ValueError("Cannot follow yourself")
        
        if self.is_following(follower_id, following_id):
            return False  # Already following
        
        # Add to following/followers sets
        if follower_id not in self.follows:
            self.follows[follower_id] = set()
        if following_id not in self.followers:
            self.followers[following_id] = set()
        
        self.follows[follower_id].add(following_id)
        self.followers[following_id].add(follower_id)
        
        # Check if mutual
        is_mutual = self.is_following(following_id, follower_id)
        
        # Create follow record
        follow = Follow(
            follower_id=follower_id,
            following_id=following_id,
            is_mutual=is_mutual
        )
        self.follow_records.append(follow)
        
        # Update mutual status for existing follow if needed
        if is_mutual:
            self._update_mutual_status(follower_id, following_id)
        
        return True
    
    def unfollow_user(self, follower_id: str, following_id: str) -> bool:
        """Unfollow a user"""
        if not self.is_following(follower_id, following_id):
            return False
        
        self.follows[follower_id].discard(following_id)
        self.followers[following_id].discard(follower_id)
        
        # Remove follow record and update mutual status
        self.follow_records = [
            f for f in self.follow_records 
            if not (f.follower_id == follower_id and f.following_id == following_id)
        ]
        
        # Update mutual status for remaining follow
        self._update_mutual_status(following_id, follower_id)
        
        return True
    
    def is_following(self, follower_id: str, following_id: str) -> bool:
        """Check if user is following another user"""
        return following_id in self.follows.get(follower_id, set())
    
    def get_followers(self, user_id: str) -> Set[str]:
        """Get all followers of a user"""
        return self.followers.get(user_id, set()).copy()
    
    def get_following(self, user_id: str) -> Set[str]:
        """Get all users that a user is following"""
        return self.follows.get(user_id, set()).copy()
    
    def get_mutual_followers(self, user_id: str) -> Set[str]:
        """Get users who mutually follow each other"""
        following = self.get_following(user_id)
        followers = self.get_followers(user_id)
        return following.intersection(followers)
    
    def get_follow_suggestions(self, user_id: str, limit: int = 10) -> List[str]:
        """Get follow suggestions based on mutual connections"""
        following = self.get_following(user_id)
        suggestions = set()
        
        # Find users followed by people you follow
        for followed_user in following:
            their_following = self.get_following(followed_user)
            suggestions.update(their_following)
        
        # Remove self and already following
        suggestions.discard(user_id)
        suggestions -= following
        
        return list(suggestions)[:limit]
    
    def _update_mutual_status(self, user1: str, user2: str):
        """Update mutual status for follow relationships"""
        is_mutual = (self.is_following(user1, user2) and 
                    self.is_following(user2, user1))
        
        for follow in self.follow_records:
            if ((follow.follower_id == user1 and follow.following_id == user2) or
                (follow.follower_id == user2 and follow.following_id == user1)):
                follow.is_mutual = is_mutual