from typing import Dict, List, Optional
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
import uuid

class ReportCategory(Enum):
    SPAM = "spam"
    HARASSMENT = "harassment"
    HATE_SPEECH = "hate_speech"
    VIOLENCE = "violence"
    PRIVACY_VIOLATION = "privacy_violation"
    COPYRIGHT = "copyright"
    OTHER = "other"

class ReportStatus(Enum):
    PENDING = "pending"
    UNDER_REVIEW = "under_review"
    RESOLVED = "resolved"
    DISMISSED = "dismissed"

@dataclass
class Report:
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    reporter_id: str = ""
    reported_content_id: str = ""
    reported_user_id: Optional[str] = None
    category: ReportCategory = ReportCategory.OTHER
    description: str = ""
    status: ReportStatus = ReportStatus.PENDING
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)
    moderator_notes: str = ""
    resolution: str = ""

class ReportingSystem:
    def __init__(self):
        self.reports: Dict[str, Report] = {}
        self.user_report_counts: Dict[str, int] = {}

    def submit_report(self, reporter_id: str, reported_content_id: str, 
                     category: ReportCategory, description: str,
                     reported_user_id: Optional[str] = None) -> str:
        if not reporter_id or not reported_content_id:
            raise ValueError("Reporter ID and reported content ID are required")
        
        if not description.strip():
            raise ValueError("Report description cannot be empty")
        
        # Check for report spam (same user reporting too frequently)
        if self._is_report_spam(reporter_id):
            raise ValueError("Too many reports submitted recently")
        
        report = Report(
            reporter_id=reporter_id,
            reported_content_id=reported_content_id,
            reported_user_id=reported_user_id,
            category=category,
            description=description.strip()
        )
        
        self.reports[report.id] = report
        self.user_report_counts[reporter_id] = self.user_report_counts.get(reporter_id, 0) + 1
        
        return report.id

    def get_report(self, report_id: str) -> Optional[Report]:
        return self.reports.get(report_id)

    def update_report_status(self, report_id: str, status: ReportStatus, 
                           moderator_notes: str = "", resolution: str = "") -> bool:
        if report_id not in self.reports:
            return False
        
        report = self.reports[report_id]
        report.status = status
        report.updated_at = datetime.utcnow()
        
        if moderator_notes:
            report.moderator_notes = moderator_notes
        if resolution:
            report.resolution = resolution
        
        return True

    def get_pending_reports(self) -> List[Report]:
        return [r for r in self.reports.values() if r.status == ReportStatus.PENDING]

    def get_reports_by_category(self, category: ReportCategory) -> List[Report]:
        return [r for r in self.reports.values() if r.category == category]

    def get_reports_for_content(self, content_id: str) -> List[Report]:
        return [r for r in self.reports.values() if r.reported_content_id == content_id]

    def _is_report_spam(self, reporter_id: str) -> bool:
        # Simple rate limiting: max 5 reports per user
        return self.user_report_counts.get(reporter_id, 0) >= 5