import type { Category } from '../types'

export const CATEGORIES: Category[] = [
  { id: 'salary', name: 'Salary', type: 'income', color: '#6366f1', icon: 'briefcase' },
  { id: 'freelance', name: 'Freelance', type: 'income', color: '#0ea5e9', icon: 'laptop' },
  { id: 'investments', name: 'Investments', type: 'income', color: '#10b981', icon: 'trending-up' },
  { id: 'gifts', name: 'Gifts', type: 'income', color: '#ec4899', icon: 'gift' },
  { id: 'other-income', name: 'Other Income', type: 'income', color: '#14b8a6', icon: 'plus-circle' },

  { id: 'housing', name: 'Housing', type: 'expense', color: '#f97316', icon: 'home' },
  { id: 'food', name: 'Food & Dining', type: 'expense', color: '#f59e0b', icon: 'utensils' },
  { id: 'transportation', name: 'Transportation', type: 'expense', color: '#3b82f6', icon: 'car' },
  { id: 'shopping', name: 'Shopping', type: 'expense', color: '#d946ef', icon: 'shopping-bag' },
  { id: 'entertainment', name: 'Entertainment', type: 'expense', color: '#a855f7', icon: 'film' },
  { id: 'bills', name: 'Bills & Utilities', type: 'expense', color: '#eab308', icon: 'zap' },
  { id: 'healthcare', name: 'Healthcare', type: 'expense', color: '#f43f5e', icon: 'heart' },
  { id: 'education', name: 'Education', type: 'expense', color: '#06b6d4', icon: 'book' },
  { id: 'travel', name: 'Travel', type: 'expense', color: '#8b5cf6', icon: 'plane' },
  { id: 'other-expense', name: 'Other Expense', type: 'expense', color: '#64748b', icon: 'more-horizontal' },
]

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((category) => category.id === id)
}

export function getCategoriesByType(type: Category['type']): Category[] {
  return CATEGORIES.filter((category) => category.type === type)
}
