import React from 'react'

interface BadgeProps {
  variant?: 'warning' | 'error' | 'success' | 'info'
  pulse?: boolean
  children: React.ReactNode
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'warning',
  pulse = false,
  children,
  className = '',
}) => {
  const variants = {
    warning: 'bg-brutal-yellow text-brutal-black',
    error: 'bg-brutal-red text-white',
    success: 'bg-brutal-green text-brutal-black',
    info: 'bg-brutal-blue text-white',
  }

  return (
    <div
      className={`
        inline-flex items-center justify-center
        min-w-[24px] h-6 px-2
        text-xs font-bold font-mono uppercase tracking-wide
        border-2 border-brutal-black
        shadow-brutal-sm
        ${variants[variant]}
        ${pulse ? 'animate-pulse-fast' : ''}
        ${className}
      `
        .replace(/\s+/g, ' ')
        .trim()}
    >
      {children}
    </div>
  )
}
