from dataclasses import dataclass, asdict
from datetime import datetime
from typing import Optional, Dict, Any
import json

@dataclass
class TrendingContent:
    id: str
    title: str
    content: str
    source: str  # 'twitter', 'reddit', 'google_news'
    created_at: datetime
    metadata: Dict[str, Any]
    url: Optional[str] = None
    
    def to_dict(self) -> Dict[str, Any]:
        data = asdict(self)
        data['created_at'] = self.created_at.isoformat()
        data['metadata'] = json.dumps(self.metadata)
        return data