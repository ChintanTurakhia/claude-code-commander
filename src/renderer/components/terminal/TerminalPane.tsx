import React from 'react'
import { Instance } from '../../../shared/types'
import { Card } from '../ui'
import { TerminalHeader } from './TerminalHeader'
import { TerminalView } from './TerminalView'
import { useInstancesStore } from '../../store/instances.store'

interface TerminalPaneProps {
  instance: Instance
  selected: boolean
  onSelect: () => void
}

export const TerminalPane: React.FC<TerminalPaneProps> = ({ instance, selected, onSelect }) => {
  const removeInstance = useInstancesStore((state) => state.removeInstance)
  const notificationCount = useInstancesStore(
    (state) => state.notificationCounts.get(instance.id) || 0
  )

  const handleClose = async () => {
    if (
      window.confirm(`Are you sure you want to close "${instance.name}"? The session will be saved.`)
    ) {
      await removeInstance(instance.id)
    }
  }

  const getCardStatus = () => {
    if (instance.status === 'waiting_input') return 'warning'
    if (instance.status === 'error') return 'error'
    if (selected) return 'active'
    return 'idle'
  }

  return (
    <Card status={getCardStatus()} selected={selected} onClick={onSelect} className="h-full min-h-0 overflow-hidden">
      <TerminalHeader
        name={instance.name}
        status={instance.status}
        hasNotification={notificationCount > 0}
        onClose={handleClose}
      />
      <div className="flex-1 min-h-0 overflow-hidden h-full">
        <TerminalView instanceId={instance.id} />
      </div>
    </Card>
  )
}
