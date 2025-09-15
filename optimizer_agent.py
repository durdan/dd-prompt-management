from typing import List, Dict, Any
from models import OptimizationReport

class OptimizerAgent:
    def __init__(self):
        self.cost_per_1k_tokens = 0.002  # GPT-3.5-turbo pricing
        self.avg_tokens_per_request = 150  # Estimated
    
    def analyze_usage(self, metrics: Dict[str, Any]) -> OptimizationReport:
        """Analyze API usage and provide optimization recommendations."""
        total_requests = metrics.get("total_requests", 0)
        cache_hit_rate = metrics.get("cache_hit_rate", 0.0)
        avg_response_time = metrics.get("avg_response_time", 0.0)
        
        # Calculate cost estimate
        cost_estimate = self._calculate_cost(total_requests)
        
        # Generate recommendations
        recommendations = self._generate_recommendations(
            total_requests, cache_hit_rate, avg_response_time
        )
        
        return OptimizationReport(
            total_requests=total_requests,
            cache_hit_rate=cache_hit_rate,
            avg_response_time=avg_response_time,
            cost_estimate=cost_estimate,
            recommendations=recommendations
        )
    
    def _calculate_cost(self, total_requests: int) -> float:
        """Estimate API costs based on usage."""
        total_tokens = total_requests * self.avg_tokens_per_request
        return (total_tokens / 1000) * self.cost_per_1k_tokens
    
    def _generate_recommendations(self, requests: int, hit_rate: float, response_time: float) -> List[str]:
        """Generate optimization recommendations based on metrics."""
        recommendations = []
        
        if hit_rate < 0.3:
            recommendations.append("Low cache hit rate detected. Consider increasing cache TTL or improving cache key generation.")
        
        if response_time > 2.0:
            recommendations.append("High response times detected. Consider using a faster model or implementing request batching.")
        
        if requests > 1000:
            recommendations.append("High API usage detected. Consider implementing rate limiting and request queuing.")
        
        if hit_rate > 0.8:
            recommendations.append("Excellent cache performance! Current caching strategy is working well.")
        
        if not recommendations:
            recommendations.append("API usage is within optimal parameters. No immediate optimizations needed.")
        
        return recommendations