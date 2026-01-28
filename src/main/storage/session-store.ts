import Store from 'electron-store'
import { StoredSession } from '../../shared/types'

interface StoredConfig {
  sessions: StoredSession[]
  lastActiveInstanceId?: string
  gridLayout: 'auto' | '2x2' | '3x3' | '4x3'
  autoRestoreOnStartup: boolean
  recentDirectories: string[]
}

class SessionStore {
  private store: Store<StoredConfig>

  constructor() {
    this.store = new Store<StoredConfig>({
      name: 'claude-commander-sessions',
      defaults: {
        sessions: [],
        gridLayout: 'auto',
        autoRestoreOnStartup: true,
        recentDirectories: [],
      },
    })
  }

  saveSession(session: StoredSession): void {
    const sessions = this.store.get('sessions', [])
    const existingIdx = sessions.findIndex((s) => s.instanceId === session.instanceId)

    if (existingIdx >= 0) {
      sessions[existingIdx] = session
    } else {
      sessions.push(session)
    }

    this.store.set('sessions', sessions)
  }

  getSessions(): StoredSession[] {
    return this.store.get('sessions', [])
  }

  getSession(instanceId: string): StoredSession | undefined {
    const sessions = this.store.get('sessions', [])
    return sessions.find((s) => s.instanceId === instanceId)
  }

  deleteSession(instanceId: string): void {
    const sessions = this.store.get('sessions', []).filter((s) => s.instanceId !== instanceId)
    this.store.set('sessions', sessions)
  }

  updateSessionId(instanceId: string, claudeSessionId: string): void {
    const sessions = this.store.get('sessions', [])
    const session = sessions.find((s) => s.instanceId === instanceId)
    if (session) {
      session.claudeSessionId = claudeSessionId
      session.lastActiveAt = new Date().toISOString()
      this.store.set('sessions', sessions)
    }
  }

  getGridLayout(): string {
    return this.store.get('gridLayout', 'auto')
  }

  setGridLayout(layout: 'auto' | '2x2' | '3x3' | '4x3'): void {
    this.store.set('gridLayout', layout)
  }

  getAutoRestore(): boolean {
    return this.store.get('autoRestoreOnStartup', true)
  }

  setAutoRestore(value: boolean): void {
    this.store.set('autoRestoreOnStartup', value)
  }

  setLastActiveInstance(instanceId: string): void {
    this.store.set('lastActiveInstanceId', instanceId)
  }

  getLastActiveInstance(): string | undefined {
    return this.store.get('lastActiveInstanceId')
  }

  getRecentDirectories(): string[] {
    return this.store.get('recentDirectories', [])
  }

  addRecentDirectory(dir: string): void {
    const recent = this.store.get('recentDirectories', [])
    // Remove if already exists (to move to front)
    const filtered = recent.filter((d) => d !== dir)
    // Add to front
    filtered.unshift(dir)
    // Limit to 10
    const limited = filtered.slice(0, 10)
    this.store.set('recentDirectories', limited)
  }
}

export const sessionStore = new SessionStore()
