from dataclasses import dataclass
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime

class Category(Enum):
    TECH = "Tech"
    BUSINESS = "Business"
    CREATIVE = "Creative"
    NEWS = "News"
    ENTERTAINMENT = "Entertainment"
    EDUCATIONAL = "Educational"

@dataclass
class Tag:
    name: str
    confidence: float
    category: Category

@dataclass
class CategorizedPrompt:
    text: str
    primary_category: Category
    confidence: float
    tags: List[Tag]
    timestamp: datetime
    cached: bool = False

@dataclass
class OptimizationReport:
    total_requests: int
    cache_hit_rate: float
    avg_response_time: float
    cost_estimate: float
    recommendations: List[str]