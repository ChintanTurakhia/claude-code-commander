import React from 'react'
import { DisplayStatus } from '../../../shared/types'

interface InstanceStatusIndicatorProps {
  id: string
  name: string
  displayStatus: DisplayStatus
  hasNotification: boolean
  isSelected: boolean
  onClick: () => void
}

const statusStyles = {
  thinking: {
    bg: 'bg-brutal-blue',
    animate: 'animate-pulse',
    label: 'Thinking',
  },
  needs_input: {
    bg: 'bg-brutal-yellow',
    animate: 'animate-pulse',
    label: 'Needs Input',
  },
  done: {
    bg: 'bg-brutal-green',
    animate: '',
    label: 'Ready',
  },
  inactive: {
    bg: 'bg-gray-500',
    animate: '',
    label: 'Inactive',
  },
}

export const InstanceStatusIndicator: React.FC<InstanceStatusIndicatorProps> = ({
  name,
  displayStatus,
  hasNotification,
  isSelected,
  onClick,
}) => {
  const style = statusStyles[displayStatus]

  return (
    <button
      onClick={onClick}
      title={`${name} - ${style.label}`}
      className={`
        relative
        w-6 h-6
        flex items-center justify-center
        border-2 border-brutal-black
        ${style.bg}
        ${style.animate}
        ${isSelected ? 'ring-2 ring-white ring-offset-1 ring-offset-brutal-black' : ''}
        hover:scale-110
        transition-transform
        cursor-pointer
        shadow-brutal-sm
      `}
    >
      {/* Notification dot */}
      {hasNotification && (
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-brutal-red rounded-full border border-brutal-black animate-pulse" />
      )}
    </button>
  )
}
