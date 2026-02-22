import { cn } from '@/lib/utils'
import type { NewsCategory } from '@/types'
import { getCategoryConfig } from '@/lib/constants'

interface CategoryChipProps {
  category: NewsCategory
  selected?: boolean
  onClick?: () => void
  size?: 'sm' | 'md'
}

export default function CategoryChip({ category, selected, onClick, size = 'md' }: CategoryChipProps) {
  const config = getCategoryConfig(category)
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center rounded-full font-medium transition-all whitespace-nowrap',
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
        selected
          ? 'bg-primary-600 text-white'
          : config.color
      )}
    >
      {config.label}
    </button>
  )
}
