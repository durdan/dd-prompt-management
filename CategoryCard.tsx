import React from 'react';
import { Category } from './types';

interface CategoryCardProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (id: string) => void;
  viewMode: 'grid' | 'list';
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onEdit,
  onDelete,
  viewMode,
}) => {
  const statusColors = {
    active: '#10b981',
    inactive: '#f59e0b',
    archived: '#6b7280',
  };

  return (
    <div className={`category-card ${viewMode}`}>
      {category.imageUrl && (
        <div className="category-image">
          <img src={category.imageUrl} alt={category.name} />
        </div>
      )}
      
      <div className="category-content">
        <div className="category-header">
          <h3 className="category-name">{category.name}</h3>
          <span 
            className="category-status"
            style={{ backgroundColor: statusColors[category.status] }}
          >
            {category.status}
          </span>
        </div>
        
        <p className="category-description">{category.description}</p>
        
        <div className="category-tags">
          {category.tags.map(tag => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
        
        <div className="category-meta">
          <span>Created: {category.createdAt.toLocaleDateString()}</span>
          <span>Updated: {category.updatedAt.toLocaleDateString()}</span>
        </div>
        
        <div className="category-actions">
          <button 
            onClick={() => onEdit(category)}
            className="btn btn-secondary"
          >
            Edit
          </button>
          <button 
            onClick={() => onDelete(category.id)}
            className="btn btn-danger"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};