import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS, SpawnOptions, StoredSession, InputPrompt, StateChange } from '../shared/types'

export type ElectronAPI = typeof electronAPI

const electronAPI = {
  terminal: {
    spawn: (instanceId: string, options: SpawnOptions) =>
      ipcRenderer.invoke(IPC_CHANNELS.TERMINAL_SPAWN, instanceId, options),

    write: (instanceId: string, data: string) =>
      ipcRenderer.send(IPC_CHANNELS.TERMINAL_WRITE, instanceId, data),

    resize: (instanceId: string, cols: number, rows: number) =>
      ipcRenderer.send(IPC_CHANNELS.TERMINAL_RESIZE, instanceId, cols, rows),

    kill: (instanceId: string) => ipcRenderer.invoke(IPC_CHANNELS.TERMINAL_KILL, instanceId),

    onData: (callback: (instanceId: string, data: string) => void) => {
      const handler = (_event: Electron.IpcRendererEvent, instanceId: string, data: string) =>
        callback(instanceId, data)
      ipcRenderer.on(IPC_CHANNELS.TERMINAL_DATA, handler)
      return () => ipcRenderer.removeListener(IPC_CHANNELS.TERMINAL_DATA, handler)
    },

    onExit: (callback: (instanceId: string, code: number) => void) => {
      const handler = (_event: Electron.IpcRendererEvent, instanceId: string, code: number) =>
        callback(instanceId, code)
      ipcRenderer.on(IPC_CHANNELS.TERMINAL_EXIT, handler)
      return () => ipcRenderer.removeListener(IPC_CHANNELS.TERMINAL_EXIT, handler)
    },
  },

  session: {
    save: (session: StoredSession) => ipcRenderer.invoke(IPC_CHANNELS.SESSION_SAVE, session),

    load: (instanceId: string) => ipcRenderer.invoke(IPC_CHANNELS.SESSION_LOAD, instanceId),

    delete: (instanceId: string) => ipcRenderer.invoke(IPC_CHANNELS.SESSION_DELETE, instanceId),

    list: () => ipcRenderer.invoke(IPC_CHANNELS.SESSION_LIST),

    restoreAll: () => ipcRenderer.invoke(IPC_CHANNELS.SESSION_RESTORE_ALL),
  },

  notification: {
    onInputNeeded: (callback: (instanceId: string, prompt: InputPrompt) => void) => {
      const handler = (
        _event: Electron.IpcRendererEvent,
        instanceId: string,
        prompt: InputPrompt
      ) => callback(instanceId, prompt)
      ipcRenderer.on(IPC_CHANNELS.NOTIFY_INPUT_NEEDED, handler)
      return () => ipcRenderer.removeListener(IPC_CHANNELS.NOTIFY_INPUT_NEEDED, handler)
    },
  },

  instance: {
    onFocus: (callback: (instanceId: string) => void) => {
      const handler = (_event: Electron.IpcRendererEvent, instanceId: string) =>
        callback(instanceId)
      ipcRenderer.on(IPC_CHANNELS.INSTANCE_FOCUS, handler)
      return () => ipcRenderer.removeListener(IPC_CHANNELS.INSTANCE_FOCUS, handler)
    },
  },

  dialog: {
    openDirectory: (): Promise<string | null> =>
      ipcRenderer.invoke(IPC_CHANNELS.DIALOG_OPEN_DIRECTORY),

    getRecentDirectories: (): Promise<string[]> =>
      ipcRenderer.invoke(IPC_CHANNELS.RECENT_DIRS_GET),
  },

  status: {
    onStatusChange: (callback: (instanceId: string, stateChange: StateChange) => void) => {
      const handler = (
        _event: Electron.IpcRendererEvent,
        instanceId: string,
        stateChange: StateChange
      ) => callback(instanceId, stateChange)
      ipcRenderer.on(IPC_CHANNELS.STATUS_CHANGE, handler)
      return () => ipcRenderer.removeListener(IPC_CHANNELS.STATUS_CHANGE, handler)
    },
  },
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)

declare global {
  interface Window {
    electronAPI: typeof electronAPI
  }
}
