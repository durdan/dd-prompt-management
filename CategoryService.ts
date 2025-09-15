import { Category, CategoryFilters, CategoryFormData, Tag } from './types';
import { CategoryRepository } from './CategoryRepository';

export class CategoryService {
  constructor(private repository: CategoryRepository) {}

  async getFilteredCategories(filters: CategoryFilters): Promise<Category[]> {
    const categories = await this.repository.getCategories();
    
    return categories.filter(category => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesSearch = 
          category.name.toLowerCase().includes(searchLower) ||
          category.description.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Tag filter
      if (filters.tags.length > 0) {
        const hasMatchingTag = filters.tags.some(tag => 
          category.tags.includes(tag)
        );
        if (!hasMatchingTag) return false;
      }

      // Status filter
      if (filters.status.length > 0 && !filters.status.includes(category.status)) {
        return false;
      }

      // Date range filter
      if (filters.dateRange) {
        const categoryDate = category.createdAt;
        if (categoryDate < filters.dateRange.start || categoryDate > filters.dateRange.end) {
          return false;
        }
      }

      return true;
    });
  }

  async createCategory(data: CategoryFormData): Promise<Category> {
    this.validateCategoryData(data);
    
    const slug = this.generateSlug(data.name);
    return this.repository.createCategory({
      ...data,
      slug,
    });
  }

  async updateCategory(id: string, data: Partial<CategoryFormData>): Promise<Category> {
    if (data.name) {
      this.validateCategoryName(data.name);
    }
    
    const updateData: Partial<Category> = { ...data };
    if (data.name) {
      updateData.slug = this.generateSlug(data.name);
    }
    
    return this.repository.updateCategory(id, updateData);
  }

  async deleteCategory(id: string): Promise<void> {
    const category = await this.repository.getCategoryById(id);
    if (!category) throw new Error('Category not found');
    
    return this.repository.deleteCategory(id);
  }

  async getTags(): Promise<Tag[]> {
    return this.repository.getTags();
  }

  async createTag(name: string, color: string): Promise<Tag> {
    this.validateTagData(name, color);
    return this.repository.createTag(name, color);
  }

  private validateCategoryData(data: CategoryFormData): void {
    if (!data.name?.trim()) throw new Error('Category name is required');
    if (!data.description?.trim()) throw new Error('Category description is required');
    this.validateCategoryName(data.name);
  }

  private validateCategoryName(name: string): void {
    if (name.length < 2) throw new Error('Category name must be at least 2 characters');
    if (name.length > 100) throw new Error('Category name must be less than 100 characters');
  }

  private validateTagData(name: string, color: string): void {
    if (!name?.trim()) throw new Error('Tag name is required');
    if (!color?.match(/^#[0-9A-F]{6}$/i)) throw new Error('Invalid color format');
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
}