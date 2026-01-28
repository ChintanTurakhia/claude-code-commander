import { ipcMain, dialog, BrowserWindow } from 'electron'
import { IPC_CHANNELS } from '../../shared/types'
import { sessionStore } from '../storage/session-store'

export function setupDialogIPC(mainWindow: BrowserWindow): void {
  // Open directory picker dialog
  ipcMain.handle(IPC_CHANNELS.DIALOG_OPEN_DIRECTORY, async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory', 'createDirectory'],
      title: 'Select Working Directory',
    })

    if (!result.canceled && result.filePaths.length > 0) {
      const selectedDir = result.filePaths[0]
      // Add to recent directories
      sessionStore.addRecentDirectory(selectedDir)
      return selectedDir
    }

    return null
  })

  // Get recent directories
  ipcMain.handle(IPC_CHANNELS.RECENT_DIRS_GET, () => {
    return sessionStore.getRecentDirectories()
  })
}
