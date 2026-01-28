import React from 'react'
import { Button, Badge } from '../ui'
import { useInstancesStore } from '../../store/instances.store'
import { InstanceStatusIndicator } from './InstanceStatusIndicator'

interface HeaderProps {
  onAddInstance: () => void
}

export const Header: React.FC<HeaderProps> = ({ onAddInstance }) => {
  const instanceCount = useInstancesStore((state) => state.instances.size)
  const totalNotifications = useInstancesStore((state) => state.getTotalNotifications())
  const statusInfo = useInstancesStore((state) => state.getStatusInfo())
  const selectInstance = useInstancesStore((state) => state.selectInstance)
  const selectedId = useInstancesStore((state) => state.selectedId)

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-brutal-black border-b-4 border-brutal-black drag-region">
      {/* Logo/Title */}
      <div className="flex items-center gap-4 no-drag">
        <h1 className="font-heading font-bold text-xl uppercase tracking-wider text-white">
          Claude Commander
        </h1>
        <div className="flex items-center gap-2">
          <Badge variant="info">{instanceCount}/12</Badge>
          {totalNotifications > 0 && (
            <Badge variant="warning" pulse>
              {totalNotifications} ALERT{totalNotifications > 1 ? 'S' : ''}
            </Badge>
          )}
        </div>
      </div>

      {/* Instance Status Indicators */}
      {statusInfo.length > 0 && (
        <div className="flex items-center gap-1 no-drag">
          {statusInfo.map((info) => (
            <InstanceStatusIndicator
              key={info.id}
              id={info.id}
              name={info.name}
              displayStatus={info.displayStatus}
              hasNotification={info.hasNotification}
              isSelected={info.id === selectedId}
              onClick={() => selectInstance(info.id)}
            />
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 no-drag">
        <Button
          variant="primary"
          size="sm"
          onClick={onAddInstance}
          disabled={instanceCount >= 12}
        >
          + ADD INSTANCE
        </Button>
      </div>
    </header>
  )
}
