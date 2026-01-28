export const IPC_CHANNELS = {
  // Terminal operations
  TERMINAL_SPAWN: 'terminal:spawn',
  TERMINAL_WRITE: 'terminal:write',
  TERMINAL_RESIZE: 'terminal:resize',
  TERMINAL_KILL: 'terminal:kill',
  TERMINAL_DATA: 'terminal:data',
  TERMINAL_EXIT: 'terminal:exit',

  // Instance management
  INSTANCE_CREATE: 'instance:create',
  INSTANCE_DELETE: 'instance:delete',
  INSTANCE_LIST: 'instance:list',
  INSTANCE_FOCUS: 'instance:focus',

  // Session persistence
  SESSION_SAVE: 'session:save',
  SESSION_LOAD: 'session:load',
  SESSION_DELETE: 'session:delete',
  SESSION_LIST: 'session:list',
  SESSION_RESTORE_ALL: 'session:restore-all',

  // Notifications
  NOTIFY_INPUT_NEEDED: 'notify:input-needed',
  NOTIFY_CLEAR: 'notify:clear',

  // Status
  STATUS_CHANGE: 'status:change',

  // Dialog
  DIALOG_OPEN_DIRECTORY: 'dialog:open-directory',
  RECENT_DIRS_GET: 'recent-dirs:get',
} as const

export type IPCChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]
