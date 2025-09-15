export interface Category {
  id: string;
  name: string;
  description: string;
  slug: string;
  tags: string[];
  status: 'active' | 'inactive' | 'archived';
  createdAt: Date;
  updatedAt: Date;
  parentId?: string;
  imageUrl?: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  usageCount: number;
}

export interface CategoryFilters {
  search: string;
  tags: string[];
  status: Category['status'][];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface CategoryFormData {
  name: string;
  description: string;
  tags: string[];
  status: Category['status'];
  parentId?: string;
  imageUrl?: string;
}