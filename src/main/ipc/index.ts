import { BrowserWindow } from 'electron'
import { setupTerminalIPC } from './terminal.ipc'
import { setupSessionIPC } from './session.ipc'
import { setupDialogIPC } from './dialog.ipc'

export function setupAllIPC(mainWindow: BrowserWindow): void {
  setupTerminalIPC(mainWindow)
  setupSessionIPC()
  setupDialogIPC(mainWindow)
}
