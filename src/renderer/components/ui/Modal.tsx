import React, { useEffect } from 'react'
import { Button } from './Button'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-brutal-black/50" onClick={onClose} />

      {/* Modal */}
      <div
        className="
          relative
          bg-brutal-cream
          border-4 border-brutal-black
          shadow-brutal-xl
          min-w-[400px] max-w-[600px]
          max-h-[80vh]
          overflow-hidden
          flex flex-col
        "
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b-4 border-brutal-black bg-brutal-black">
          <h2 className="font-heading font-bold text-lg uppercase tracking-wide text-white">
            {title}
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose} className="border-white text-white">
            ✕
          </Button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}
