export const PAGE_SIZE_OPTIONS = [10, 25, 50] as const
export const DEFAULT_PAGE_SIZE = 25

export type PageItem = number | 'ellipsis'

/**
 * Windows the numbered pages around the current one so the control stays a
 * fixed width regardless of how many pages exist (always shows first, last
 * and up to 3 pages around the current one, with "..." gaps between).
 */
export function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)

  const items: PageItem[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) items.push('ellipsis')
  for (let page = start; page <= end; page++) items.push(page)
  if (end < total - 1) items.push('ellipsis')
  items.push(total)

  return items
}
