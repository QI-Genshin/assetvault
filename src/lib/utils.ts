import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateDays(targetDate: string): number {
  const target = new Date(targetDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  target.setHours(0, 0, 0, 0)
  
  const diffTime = target.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  return diffDays
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

export function formatFullDate(dateString: string): string {
  const date = new Date(dateString)
  const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const weekDay = weekDays[date.getDay()]
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${weekDay}`
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    life: '#5B9AFF',
    anniversary: '#FF8E8E',
    work: '#74D183',
    birthday: '#FFD747',
    travel: '#A78BFF',
    study: '#A78BFF',
    other: '#9CA3AF',
  }
  return colors[category] || colors.other
}

export function getCategoryBg(category: string): string {
  const bgs: Record<string, string> = {
    life: '#E0EDFF',
    anniversary: '#FFE0E0',
    work: '#F1FFF4',
    birthday: '#FFF9E1',
    travel: '#F6F1FF',
    study: '#F6F1FF',
    other: '#F3F4F6',
  }
  return bgs[category] || bgs.other
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    life: '生活',
    anniversary: '纪念日',
    work: '工作',
    birthday: '生日',
    travel: '旅行',
    study: '学习',
    other: '其他',
  }
  return labels[category] || labels.other
}
