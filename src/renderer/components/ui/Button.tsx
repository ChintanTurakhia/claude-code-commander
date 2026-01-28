import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = `
    font-family: var(--font-heading)
    font-bold
    uppercase
    tracking-wider
    border-4 border-brutal-black
    cursor-pointer
    transition-all duration-100
    select-none
    inline-flex items-center justify-center gap-2
  `

  const variants = {
    primary: 'bg-brutal-orange text-white hover:bg-orange-600',
    secondary: 'bg-brutal-cream text-brutal-black hover:bg-gray-100',
    danger: 'bg-brutal-pink text-white hover:bg-pink-600',
    ghost: 'bg-transparent border-dashed hover:bg-gray-50',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }

  const enabledStyles = `
    hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-md
    active:translate-x-0.5 active:translate-y-0.5 active:shadow-none
  `

  const disabledStyles = 'opacity-50 cursor-not-allowed'

  return (
    <button
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${disabled ? disabledStyles : enabledStyles}
        ${className}
      `
        .replace(/\s+/g, ' ')
        .trim()}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}
