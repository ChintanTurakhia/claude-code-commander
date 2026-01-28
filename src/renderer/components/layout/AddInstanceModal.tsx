import React, { useState, useEffect } from 'react'
import { Modal, Button } from '../ui'
import { useInstancesStore } from '../../store/instances.store'

interface AddInstanceModalProps {
  isOpen: boolean
  onClose: () => void
}

export const AddInstanceModal: React.FC<AddInstanceModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('')
  const [workingDirectory, setWorkingDirectory] = useState('')
  const [yoloMode, setYoloMode] = useState(false)
  const [recentDirs, setRecentDirs] = useState<string[]>([])
  const [showRecentDirs, setShowRecentDirs] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const addInstance = useInstancesStore((state) => state.addInstance)
  const instanceCount = useInstancesStore((state) => state.instances.size)

  // Load recent directories when modal opens
  useEffect(() => {
    if (isOpen) {
      window.electronAPI.dialog.getRecentDirectories().then(setRecentDirs)
    }
  }, [isOpen])

  const handleBrowse = async () => {
    const selectedDir = await window.electronAPI.dialog.openDirectory()
    if (selectedDir) {
      setWorkingDirectory(selectedDir)
      // Refresh recent dirs
      window.electronAPI.dialog.getRecentDirectories().then(setRecentDirs)
    }
  }

  const handleSelectRecentDir = (dir: string) => {
    setWorkingDirectory(dir)
    setShowRecentDirs(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const instanceName = name.trim() || `Instance ${instanceCount + 1}`
      // Leave empty to let main process use HOME - don't use process.env here (not available in renderer)
      const dir = workingDirectory.trim() || ''

      await addInstance({
        name: instanceName,
        workingDirectory: dir,
        yoloMode,
      })

      setName('')
      setWorkingDirectory('')
      setYoloMode(false)
      onClose()
    } catch (err) {
      setError((err as Error).message || 'Failed to create instance')
    } finally {
      setIsLoading(false)
    }
  }

  const inputStyles = `
    w-full px-3 py-2
    font-mono text-sm
    border-4 border-brutal-black
    bg-white
    focus:outline-none focus:ring-2 focus:ring-brutal-orange focus:ring-offset-2
    placeholder:text-gray-400
  `

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Claude Instance">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name field */}
        <div>
          <label className="block font-heading font-bold text-sm uppercase tracking-wide mb-2">
            Instance Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={`Instance ${instanceCount + 1}`}
            className={inputStyles}
            autoFocus
          />
        </div>

        {/* Working directory field */}
        <div>
          <label className="block font-heading font-bold text-sm uppercase tracking-wide mb-2">
            Working Directory
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={workingDirectory}
              onChange={(e) => setWorkingDirectory(e.target.value)}
              placeholder="~/projects/my-app"
              className={`${inputStyles} flex-1`}
            />
            <Button type="button" variant="secondary" onClick={handleBrowse}>
              Browse
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Leave empty to use home directory
          </p>

          {/* Recent directories dropdown */}
          {recentDirs.length > 0 && (
            <div className="mt-2 relative">
              <button
                type="button"
                onClick={() => setShowRecentDirs(!showRecentDirs)}
                className="text-xs font-mono text-brutal-blue hover:underline flex items-center gap-1"
              >
                Recent directories
                <span className={`transform transition-transform ${showRecentDirs ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>
              {showRecentDirs && (
                <ul className="absolute z-10 mt-1 w-full bg-white border-4 border-brutal-black shadow-brutal max-h-40 overflow-y-auto">
                  {recentDirs.map((dir) => (
                    <li key={dir}>
                      <button
                        type="button"
                        onClick={() => handleSelectRecentDir(dir)}
                        className="w-full text-left px-3 py-2 font-mono text-xs hover:bg-brutal-yellow truncate"
                      >
                        {dir}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* YOLO Mode toggle */}
        <div className="border-4 border-brutal-orange bg-brutal-orange/10 p-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={yoloMode}
              onChange={(e) => setYoloMode(e.target.checked)}
              className="w-5 h-5 border-2 border-brutal-black accent-brutal-orange"
            />
            <div>
              <span className="font-heading font-bold text-sm uppercase tracking-wide">
                YOLO Mode
              </span>
              <p className="text-xs text-gray-600 mt-0.5">
                Skip all permission prompts (--dangerously-skip-permissions)
              </p>
            </div>
          </label>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 bg-brutal-pink/10 border-2 border-brutal-pink text-brutal-pink text-sm">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create Instance'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
