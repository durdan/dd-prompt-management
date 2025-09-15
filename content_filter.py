import re
from typing import List, Dict, Any, Optional
from enum import Enum
from dataclasses import dataclass
from datetime import datetime

class ContentSeverity(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class FilterAction(Enum):
    ALLOW = "allow"
    FLAG = "flag"
    BLOCK = "block"
    QUARANTINE = "quarantine"

@dataclass
class FilterResult:
    action: FilterAction
    severity: ContentSeverity
    reasons: List[str]
    confidence: float
    metadata: Dict[str, Any]

class ContentFilter:
    def __init__(self):
        self.profanity_patterns = [
            r'\b(spam|scam|fake)\b',
            r'\b(hate|violence|threat)\b',
            r'\b(harassment|abuse|bully)\b'
        ]
        self.spam_indicators = [
            r'(click here|buy now|limited time)',
            r'(\$\d+|\d+% off|free money)',
            r'(urgent|act now|don\'t miss)'
        ]
        self.personal_data_patterns = [
            r'\b\d{3}-\d{2}-\d{4}\b',  # SSN
            r'\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b',  # Credit card
            r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'  # Email
        ]

    def filter_content(self, content: str, user_id: str = None) -> FilterResult:
        if not content or not isinstance(content, str):
            raise ValueError("Content must be a non-empty string")
        
        reasons = []
        max_severity = ContentSeverity.LOW
        confidence = 0.0
        
        # Check for profanity/harmful content
        profanity_score = self._check_profanity(content)
        if profanity_score > 0:
            reasons.append("Potentially harmful language detected")
            max_severity = ContentSeverity.HIGH if profanity_score > 0.7 else ContentSeverity.MEDIUM
            confidence = max(confidence, profanity_score)
        
        # Check for spam
        spam_score = self._check_spam(content)
        if spam_score > 0.5:
            reasons.append("Spam indicators detected")
            max_severity = max(max_severity, ContentSeverity.MEDIUM, key=lambda x: x.value)
            confidence = max(confidence, spam_score)
        
        # Check for personal data
        pii_score = self._check_personal_data(content)
        if pii_score > 0:
            reasons.append("Personal data detected")
            max_severity = ContentSeverity.CRITICAL
            confidence = max(confidence, pii_score)
        
        # Determine action based on severity
        action = self._determine_action(max_severity, confidence)
        
        return FilterResult(
            action=action,
            severity=max_severity,
            reasons=reasons,
            confidence=confidence,
            metadata={
                "content_length": len(content),
                "user_id": user_id,
                "timestamp": datetime.utcnow().isoformat(),
                "profanity_score": profanity_score,
                "spam_score": spam_score,
                "pii_score": pii_score
            }
        )

    def _check_profanity(self, content: str) -> float:
        matches = 0
        for pattern in self.profanity_patterns:
            matches += len(re.findall(pattern, content, re.IGNORECASE))
        return min(matches / 3.0, 1.0)  # Normalize to 0-1

    def _check_spam(self, content: str) -> float:
        matches = 0
        for pattern in self.spam_indicators:
            matches += len(re.findall(pattern, content, re.IGNORECASE))
        return min(matches / 2.0, 1.0)  # Normalize to 0-1

    def _check_personal_data(self, content: str) -> float:
        for pattern in self.personal_data_patterns:
            if re.search(pattern, content):
                return 1.0
        return 0.0

    def _determine_action(self, severity: ContentSeverity, confidence: float) -> FilterAction:
        if severity == ContentSeverity.CRITICAL:
            return FilterAction.BLOCK
        elif severity == ContentSeverity.HIGH and confidence > 0.8:
            return FilterAction.BLOCK
        elif severity == ContentSeverity.HIGH or (severity == ContentSeverity.MEDIUM and confidence > 0.7):
            return FilterAction.QUARANTINE
        elif severity == ContentSeverity.MEDIUM or confidence > 0.5:
            return FilterAction.FLAG
        else:
            return FilterAction.ALLOW