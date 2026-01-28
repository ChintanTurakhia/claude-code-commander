import React from 'react'
import { InstanceStatus } from '../../../shared/types'
import { Badge } from '../ui'

interface TerminalHeaderProps {
  name: string
  status: InstanceStatus
  hasNotification: boolean
  onClose: () => void
}

export const TerminalHeader: React.FC<TerminalHeaderProps> = ({
  name,
  status,
  hasNotification,
  onClose,
}) => {
  const statusColors = {
    idle: 'bg-gray-400',
    running: 'bg-brutal-green',
    waiting_input: 'bg-brutal-yellow',
    error: 'bg-brutal-red',
    stopped: 'bg-gray-600',
  }

  return (
    <div className="flex items-center justify-between px-3 py-2 bg-brutal-black border-b-4 border-brutal-black">
      <div className="flex items-center gap-3">
        {/* Status indicator */}
        <div className={`w-3 h-3 rounded-full ${statusColors[status]}`} />

        {/* Instance name */}
        <span className="font-heading font-bold text-sm uppercase tracking-wide text-white truncate max-w-[200px]">
          {name}
        </span>

        {/* Notification badge */}
        {hasNotification && (
          <Badge variant="warning" pulse>
            INPUT
          </Badge>
        )}
      </div>

      {/* Close button */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          onClose()
        }}
        className="
          w-6 h-6
          flex items-center justify-center
          text-white hover:text-brutal-pink
          font-bold text-sm
          transition-colors
          no-drag
        "
        title="Close instance"
      >
        ✕
      </button>
    </div>
  )
}
