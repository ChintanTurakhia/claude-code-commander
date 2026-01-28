import React from 'react'
import { Instance } from '../../../shared/types'
import { TerminalPane } from '../terminal'
import { useInstancesStore } from '../../store/instances.store'

interface InstanceGridProps {
  instances: Instance[]
}

export const InstanceGrid: React.FC<InstanceGridProps> = ({ instances }) => {
  const selectedId = useInstancesStore((state) => state.selectedId)
  const selectInstance = useInstancesStore((state) => state.selectInstance)

  const getGridStyle = (): React.CSSProperties => {
    const count = instances.length
    if (count === 0 || count === 1) return { gridTemplateColumns: '1fr', gridTemplateRows: '1fr' }
    if (count === 2) return { gridTemplateColumns: 'repeat(2, 1fr)', gridTemplateRows: '1fr' }
    if (count <= 4) return { gridTemplateColumns: 'repeat(2, 1fr)', gridTemplateRows: 'repeat(2, 1fr)' }
    if (count <= 6) return { gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(2, 1fr)' }
    if (count <= 9) return { gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(3, 1fr)' }
    return { gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'repeat(3, 1fr)' }
  }

  if (instances.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-brutal-cream">
        <div className="text-center p-8">
          <div className="font-heading text-6xl mb-4">🤖</div>
          <h2 className="font-heading font-bold text-2xl uppercase tracking-wide mb-2">
            No Instances
          </h2>
          <p className="text-gray-600 mb-4">
            Click "Add Instance" to spawn your first Claude Code terminal
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className="h-full w-full grid gap-1 p-1 bg-brutal-black overflow-hidden"
      style={getGridStyle()}
    >
      {instances.map((instance) => (
        <TerminalPane
          key={instance.id}
          instance={instance}
          selected={instance.id === selectedId}
          onSelect={() => selectInstance(instance.id)}
        />
      ))}
    </div>
  )
}
