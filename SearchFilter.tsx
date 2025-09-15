import React from 'react';
import { CategoryFilters, Tag } from './types';

interface SearchFilterProps {
  filters: CategoryFilters;
  tags: Tag[];
  onFiltersChange: (filters: CategoryFilters) => void;
}

export const SearchFilter: React.FC<SearchFilterProps> = ({
  filters,
  tags,
  onFiltersChange,
}) => {
  const updateFilters = (updates: Partial<CategoryFilters>) => {
    onFiltersChange({ ...filters, ...updates });
  };

  const toggleTag = (tagName: string) => {
    const newTags = filters.tags.includes(tagName)
      ? filters.tags.filter(t => t !== tagName)
      : [...filters.tags, tagName];
    updateFilters({ tags: newTags });
  };

  const toggleStatus = (status: CategoryFilters['status'][0]) => {
    const newStatus = filters.status.includes(status)
      ? filters.status.filter(s => s !== status)
      : [...filters.status, status];
    updateFilters({ status: newStatus });
  };

  return (
    <div className="search-filter">
      <div className="search-input">
        <input
          type="text"
          placeholder="Search categories..."
          value={filters.search}
          onChange={(e) => updateFilters({ search: e.target.value })}
          className="input"
        />
      </div>

      <div className="filter-section">
        <h4>Tags</h4>
        <div className="tag-filters">
          {tags.map(tag => (
            <button
              key={tag.id}
              onClick={() => toggleTag(tag.name)}
              className={`tag-filter ${filters.tags.includes(tag.name) ? 'active' : ''}`}
              style={{ backgroundColor: tag.color }}
            >
              {tag.name}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <h4>Status</h4>
        <div className="status-filters">
          {(['active', 'inactive', 'archived'] as const).map(status => (
            <label key={status} className="checkbox-label">
              <input
                type="checkbox"
                checked={filters.status.includes(status)}
                onChange={() => toggleStatus(status)}
              />
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};