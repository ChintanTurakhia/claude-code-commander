import { ipcMain } from 'electron'
import { IPC_CHANNELS, StoredSession } from '../../shared/types'
import { sessionStore } from '../storage/session-store'

export function setupSessionIPC(): void {
  // Save session
  ipcMain.handle(IPC_CHANNELS.SESSION_SAVE, async (_event, session: StoredSession) => {
    try {
      sessionStore.saveSession(session)
      return { success: true }
    } catch (error) {
      return { success: false, error: (error as Error).message }
    }
  })

  // Load single session
  ipcMain.handle(IPC_CHANNELS.SESSION_LOAD, async (_event, instanceId: string) => {
    const session = sessionStore.getSession(instanceId)
    return session || null
  })

  // Delete session
  ipcMain.handle(IPC_CHANNELS.SESSION_DELETE, async (_event, instanceId: string) => {
    sessionStore.deleteSession(instanceId)
    return { success: true }
  })

  // List all sessions
  ipcMain.handle(IPC_CHANNELS.SESSION_LIST, async () => {
    return sessionStore.getSessions()
  })

  // Get sessions to restore
  ipcMain.handle(IPC_CHANNELS.SESSION_RESTORE_ALL, async () => {
    if (!sessionStore.getAutoRestore()) {
      return []
    }
    return sessionStore.getSessions()
  })
}
