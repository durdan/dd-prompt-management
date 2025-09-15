import json
import asyncio
from typing import Dict, Set
from models import Notification

class WebSocketHandler:
    def __init__(self):
        self.connections: Dict[str, Set] = {}  # user_id -> set of websocket connections
    
    def add_connection(self, user_id: str, websocket):
        """Add websocket connection for user"""
        if user_id not in self.connections:
            self.connections[user_id] = set()
        self.connections[user_id].add(websocket)
    
    def remove_connection(self, user_id: str, websocket):
        """Remove websocket connection for user"""
        if user_id in self.connections:
            self.connections[user_id].discard(websocket)
            if not self.connections[user_id]:
                del self.connections[user_id]
    
    async def send_notification(self, user_id: str, notification: Notification):
        """Send real-time notification to user's connected clients"""
        if user_id not in self.connections:
            return
        
        message = json.dumps({
            'type': 'notification',
            'data': notification.to_dict()
        })
        
        # Send to all user's connections
        disconnected = set()
        for websocket in self.connections[user_id]:
            try:
                await websocket.send(message)
            except Exception:
                disconnected.add(websocket)
        
        # Clean up disconnected websockets
        for ws in disconnected:
            self.connections[user_id].discard(ws)