import { ipcMain, BrowserWindow, Notification } from 'electron'
import { IPC_CHANNELS, SpawnOptions, InputPrompt, StateChange } from '../../shared/types'
import { ptyManager } from '../terminal/pty-manager'
import { sessionStore } from '../storage/session-store'

export function setupTerminalIPC(mainWindow: BrowserWindow): void {
  // Spawn a new terminal instance
  ipcMain.handle(IPC_CHANNELS.TERMINAL_SPAWN, async (_event, instanceId: string, options: SpawnOptions) => {
    try {
      ptyManager.spawn(instanceId, options)
      return { success: true }
    } catch (error) {
      return { success: false, error: (error as Error).message }
    }
  })

  // Write to terminal
  ipcMain.on(IPC_CHANNELS.TERMINAL_WRITE, (_event, instanceId: string, data: string) => {
    console.log('[IPC] terminal:write received', instanceId, JSON.stringify(data))
    ptyManager.write(instanceId, data)
  })

  // Resize terminal
  ipcMain.on(IPC_CHANNELS.TERMINAL_RESIZE, (_event, instanceId: string, cols: number, rows: number) => {
    ptyManager.resize(instanceId, cols, rows)
  })

  // Kill terminal
  ipcMain.handle(IPC_CHANNELS.TERMINAL_KILL, async (_event, instanceId: string) => {
    ptyManager.kill(instanceId)
    return { success: true }
  })

  // Forward terminal data to renderer
  ptyManager.on('data', (instanceId: string, data: string) => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send(IPC_CHANNELS.TERMINAL_DATA, instanceId, data)
    }
  })

  // Forward exit events to renderer
  ptyManager.on('exit', (instanceId: string, code: number) => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send(IPC_CHANNELS.TERMINAL_EXIT, instanceId, code)
    }
  })

  // Handle input needed notifications
  ptyManager.on('inputNeeded', (instanceId: string, prompt: InputPrompt) => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send(IPC_CHANNELS.NOTIFY_INPUT_NEEDED, instanceId, prompt)

      // Show native notification
      const session = sessionStore.getSession(instanceId)
      const instanceName = session?.name || `Instance ${instanceId.slice(0, 6)}`

      const notification = new Notification({
        title: 'Claude Code - Input Required',
        body: `${instanceName} needs your attention`,
        urgency: 'critical',
        silent: false,
      })

      notification.on('click', () => {
        mainWindow.show()
        mainWindow.focus()
        mainWindow.webContents.send(IPC_CHANNELS.INSTANCE_FOCUS, instanceId)
      })

      notification.show()
    }
  })

  // Forward status changes to renderer
  ptyManager.on('statusChange', (instanceId: string, stateChange: StateChange) => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send(IPC_CHANNELS.STATUS_CHANGE, instanceId, stateChange)
    }
  })
}
