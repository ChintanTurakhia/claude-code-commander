import React from 'react'

interface CardProps {
  status?: 'idle' | 'active' | 'warning' | 'error'
  selected?: boolean
  children: React.ReactNode
  onClick?: () => void
  className?: string
}

export const Card: React.FC<CardProps> = ({
  status = 'idle',
  selected = false,
  children,
  onClick,
  className = '',
}) => {
  const statusBorders = {
    idle: 'border-brutal-black',
    active: 'border-brutal-green',
    warning: 'border-brutal-yellow',
    error: 'border-brutal-red',
  }

  return (
    <div
      className={`
        bg-brutal-cream
        border-4 ${statusBorders[status]}
        transition-all duration-100
        overflow-hidden
        flex flex-col
        ${selected ? 'shadow-brutal-lg -translate-x-1 -translate-y-1' : ''}
        ${onClick ? 'cursor-pointer hover:shadow-brutal-md hover:-translate-x-0.5 hover:-translate-y-0.5' : ''}
        ${className}
      `
        .replace(/\s+/g, ' ')
        .trim()}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
