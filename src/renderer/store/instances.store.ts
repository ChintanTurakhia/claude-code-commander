import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import { Instance, InstanceConfig, InstanceStatus, StoredSession, DisplayStatus } from '../../shared/types'

export interface InstanceStatusInfo {
  id: string
  name: string
  displayStatus: DisplayStatus
  hasNotification: boolean
}

interface InstancesState {
  instances: Map<string, Instance>
  selectedId: string | null
  notificationCounts: Map<string, number>
  displayStatuses: Map<string, DisplayStatus>

  // Actions
  addInstance: (config: InstanceConfig) => Promise<string>
  removeInstance: (id: string) => Promise<void>
  updateInstance: (id: string, updates: Partial<Instance>) => void
  setInstanceStatus: (id: string, status: InstanceStatus) => void
  setDisplayStatus: (id: string, status: DisplayStatus) => void
  selectInstance: (id: string | null) => void
  incrementNotification: (id: string) => void
  clearNotification: (id: string) => void

  // Getters
  getInstancesArray: () => Instance[]
  getInstancesNeedingInput: () => Instance[]
  getTotalNotifications: () => number
  getStatusInfo: () => InstanceStatusInfo[]
}

export const useInstancesStore = create<InstancesState>((set, get) => ({
  instances: new Map(),
  selectedId: null,
  notificationCounts: new Map(),
  displayStatuses: new Map(),

  addInstance: async (config: InstanceConfig) => {
    const id = uuidv4()
    const now = new Date().toISOString()

    const instance: Instance = {
      id,
      name: config.name,
      workingDirectory: config.workingDirectory,
      sessionId: config.resumeSessionId,
      status: 'idle',
      createdAt: now,
      lastActiveAt: now,
    }

    // Spawn the terminal
    const result = await window.electronAPI.terminal.spawn(id, {
      workingDirectory: config.workingDirectory,
      resumeSession: !!config.resumeSessionId,
      sessionId: config.resumeSessionId,
      yoloMode: config.yoloMode,
    })

    if (!result.success) {
      throw new Error(result.error || 'Failed to spawn terminal')
    }

    // Save session
    const session: StoredSession = {
      instanceId: id,
      name: config.name,
      workingDirectory: config.workingDirectory,
      claudeSessionId: config.resumeSessionId,
      createdAt: now,
      lastActiveAt: now,
    }
    await window.electronAPI.session.save(session)

    set((state) => {
      const newInstances = new Map(state.instances)
      newInstances.set(id, { ...instance, status: 'running' })
      return {
        instances: newInstances,
        selectedId: state.selectedId || id,
      }
    })

    return id
  },

  removeInstance: async (id: string) => {
    await window.electronAPI.terminal.kill(id)
    await window.electronAPI.session.delete(id)

    set((state) => {
      const newInstances = new Map(state.instances)
      newInstances.delete(id)

      const newNotifications = new Map(state.notificationCounts)
      newNotifications.delete(id)

      const newDisplayStatuses = new Map(state.displayStatuses)
      newDisplayStatuses.delete(id)

      let newSelectedId = state.selectedId
      if (state.selectedId === id) {
        const remaining = Array.from(newInstances.keys())
        newSelectedId = remaining.length > 0 ? remaining[0] : null
      }

      return {
        instances: newInstances,
        notificationCounts: newNotifications,
        displayStatuses: newDisplayStatuses,
        selectedId: newSelectedId,
      }
    })
  },

  updateInstance: (id: string, updates: Partial<Instance>) => {
    set((state) => {
      const instance = state.instances.get(id)
      if (!instance) return state

      const newInstances = new Map(state.instances)
      newInstances.set(id, {
        ...instance,
        ...updates,
        lastActiveAt: new Date().toISOString(),
      })
      return { instances: newInstances }
    })
  },

  setInstanceStatus: (id: string, status: InstanceStatus) => {
    set((state) => {
      const instance = state.instances.get(id)
      if (!instance) return state

      const newInstances = new Map(state.instances)
      newInstances.set(id, { ...instance, status })
      return { instances: newInstances }
    })
  },

  selectInstance: (id: string | null) => {
    set({ selectedId: id })
  },

  setDisplayStatus: (id: string, status: DisplayStatus) => {
    set((state) => {
      const newStatuses = new Map(state.displayStatuses)
      newStatuses.set(id, status)
      return { displayStatuses: newStatuses }
    })
  },

  incrementNotification: (id: string) => {
    set((state) => {
      const newCounts = new Map(state.notificationCounts)
      newCounts.set(id, (newCounts.get(id) || 0) + 1)

      // Also update instance status
      const instance = state.instances.get(id)
      if (instance) {
        const newInstances = new Map(state.instances)
        newInstances.set(id, { ...instance, status: 'waiting_input' })
        return { notificationCounts: newCounts, instances: newInstances }
      }

      return { notificationCounts: newCounts }
    })
  },

  clearNotification: (id: string) => {
    set((state) => {
      const newCounts = new Map(state.notificationCounts)
      newCounts.delete(id)

      // Reset instance status if it was waiting
      const instance = state.instances.get(id)
      if (instance && instance.status === 'waiting_input') {
        const newInstances = new Map(state.instances)
        newInstances.set(id, { ...instance, status: 'running' })
        return { notificationCounts: newCounts, instances: newInstances }
      }

      return { notificationCounts: newCounts }
    })
  },

  getInstancesArray: () => Array.from(get().instances.values()),

  getInstancesNeedingInput: () =>
    Array.from(get().instances.values()).filter((i) => i.status === 'waiting_input'),

  getTotalNotifications: () => {
    let total = 0
    get().notificationCounts.forEach((count) => {
      total += count
    })
    return total
  },

  getStatusInfo: () => {
    const { instances, displayStatuses, notificationCounts } = get()
    return Array.from(instances.values()).map((inst) => ({
      id: inst.id,
      name: inst.name,
      displayStatus: displayStatuses.get(inst.id) || 'done',
      hasNotification: (notificationCounts.get(inst.id) || 0) > 0,
    }))
  },
}))
