'use client'

import Modal from '@/app/components/ui/Modal'
import Button from '@/app/components/ui/Button'

interface Props {
  message: string
  onConfirm: () => void
  onClose: () => void
}

export default function ConfirmModal({ message, onConfirm, onClose }: Props) {
  return (
    <Modal title="Are you sure?" onClose={onClose}>
      <p className="text-zinc-400 text-sm">{message}</p>
      <div className="flex gap-2 justify-end">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          Delete
        </Button>
      </div>
    </Modal>
  )
}