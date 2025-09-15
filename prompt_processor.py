from typing import List
from models import CategorizedPrompt, OptimizationReport
from prompt_categorizer import PromptCategorizer
from optimizer_agent import OptimizerAgent

class PromptProcessor:
    def __init__(self, openai_api_key: str):
        self.categorizer = PromptCategorizer(openai_api_key)
        self.optimizer = OptimizerAgent()
        self.processed_prompts: List[CategorizedPrompt] = []
    
    def process_prompt(self, prompt: str) -> CategorizedPrompt:
        """Process a single prompt through categorization."""
        if not prompt or not prompt.strip():
            raise ValueError("Prompt cannot be empty")
        
        result = self.categorizer.categorize(prompt)
        self.processed_prompts.append(result)
        return result
    
    def process_batch(self, prompts: List[str]) -> List[CategorizedPrompt]:
        """Process multiple prompts."""
        if not prompts:
            raise ValueError("Prompts list cannot be empty")
        
        results = []
        for prompt in prompts:
            try:
                result = self.process_prompt(prompt)
                results.append(result)
            except Exception as e:
                print(f"Error processing prompt '{prompt[:50]}...': {e}")
                continue
        
        return results
    
    def get_optimization_report(self) -> OptimizationReport:
        """Get current optimization analysis."""
        metrics = self.categorizer.get_metrics()
        return self.optimizer.analyze_usage(metrics)
    
    def get_category_distribution(self) -> dict:
        """Get distribution of categories in processed prompts."""
        if not self.processed_prompts:
            return {}
        
        distribution = {}
        for prompt in self.processed_prompts:
            category = prompt.primary_category.value
            distribution[category] = distribution.get(category, 0) + 1
        
        return distribution