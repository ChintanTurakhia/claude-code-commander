import { useState, useEffect } from 'react'
import { Header, InstanceGrid, AddInstanceModal } from './components/layout'
import { useInstancesStore } from './store/instances.store'
import { DisplayStatus } from '../shared/types'
import './styles/globals.css'

function App() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const instances = useInstancesStore((state) => state.getInstancesArray())
  const incrementNotification = useInstancesStore((state) => state.incrementNotification)
  const selectInstance = useInstancesStore((state) => state.selectInstance)
  const setDisplayStatus = useInstancesStore((state) => state.setDisplayStatus)

  // Set up IPC listeners
  useEffect(() => {
    // Listen for input needed notifications
    const unsubInputNeeded = window.electronAPI.notification.onInputNeeded((instanceId) => {
      incrementNotification(instanceId)
    })

    // Listen for focus requests (from notification clicks)
    const unsubFocus = window.electronAPI.instance.onFocus((instanceId) => {
      selectInstance(instanceId)
    })

    // Listen for terminal exits
    const unsubExit = window.electronAPI.terminal.onExit((instanceId, code) => {
      console.log(`Instance ${instanceId} exited with code ${code}`)
      setDisplayStatus(instanceId, 'inactive')
    })

    // Listen for status changes
    const unsubStatus = window.electronAPI.status.onStatusChange((instanceId, stateChange) => {
      const displayStatus: DisplayStatus =
        stateChange.state === 'processing' ? 'thinking' :
        stateChange.state === 'waiting_input' ? 'needs_input' : 'done'
      setDisplayStatus(instanceId, displayStatus)
    })

    return () => {
      unsubInputNeeded()
      unsubFocus()
      unsubExit()
      unsubStatus()
    }
  }, [incrementNotification, selectInstance, setDisplayStatus])

  // Restore sessions on startup
  useEffect(() => {
    const restoreSessions = async () => {
      try {
        const sessions = await window.electronAPI.session.restoreAll()
        // For now, we don't auto-restore - user can add instances manually
        // In a full implementation, you could auto-spawn saved sessions here
        console.log('Available sessions to restore:', sessions)
      } catch (err) {
        console.error('Failed to restore sessions:', err)
      }
    }

    restoreSessions()
  }, [])

  return (
    <div className="h-full flex flex-col bg-brutal-cream overflow-hidden">
      <Header onAddInstance={() => setIsAddModalOpen(true)} />

      <main className="flex-1 min-h-0 overflow-hidden">
        <InstanceGrid instances={instances} />
      </main>

      <AddInstanceModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
    </div>
  )
}

export default App
