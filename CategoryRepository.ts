import { Category, Tag } from './types';

export class CategoryRepository {
  private categories: Category[] = [];
  private tags: Tag[] = [];

  async getCategories(): Promise<Category[]> {
    return [...this.categories];
  }

  async getCategoryById(id: string): Promise<Category | null> {
    return this.categories.find(cat => cat.id === id) || null;
  }

  async createCategory(data: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    const category: Category = {
      ...data,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.categories.push(category);
    return category;
  }

  async updateCategory(id: string, data: Partial<Category>): Promise<Category> {
    const index = this.categories.findIndex(cat => cat.id === id);
    if (index === -1) throw new Error('Category not found');
    
    this.categories[index] = {
      ...this.categories[index],
      ...data,
      updatedAt: new Date(),
    };
    return this.categories[index];
  }

  async deleteCategory(id: string): Promise<void> {
    const index = this.categories.findIndex(cat => cat.id === id);
    if (index === -1) throw new Error('Category not found');
    this.categories.splice(index, 1);
  }

  async getTags(): Promise<Tag[]> {
    return [...this.tags];
  }

  async createTag(name: string, color: string): Promise<Tag> {
    const tag: Tag = {
      id: this.generateId(),
      name,
      color,
      usageCount: 0,
    };
    this.tags.push(tag);
    return tag;
  }

  async deleteTag(id: string): Promise<void> {
    const index = this.tags.findIndex(tag => tag.id === id);
    if (index === -1) throw new Error('Tag not found');
    this.tags.splice(index, 1);
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}