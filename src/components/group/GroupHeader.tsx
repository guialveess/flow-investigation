import { memo, useState, useRef, useCallback } from 'react'
import { Button } from '@heroui/react'
import { DotsSixVerticalIcon, TrashIcon } from '@phosphor-icons/react'
import type { Group } from '../../types'
import { useInvestigationStore } from '../../store/investigationStore'

interface Props {
  group: Group
}

export const GroupHeader = memo(function GroupHeader({ group }: Props) {
  const { updateGroupTitle, removeGroup } = useInvestigationStore()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(group.title)
  const inputRef = useRef<HTMLInputElement>(null)

  const commitTitle = useCallback(() => {
    const trimmed = draft.trim()
    if (trimmed && trimmed !== group.title) {
      updateGroupTitle(group.id, trimmed)
    } else {
      setDraft(group.title)
    }
    setEditing(false)
  }, [draft, group.id, group.title, updateGroupTitle])

  const startEditing = useCallback(() => {
    setDraft(group.title)
    setEditing(true)
    setTimeout(() => inputRef.current?.select(), 0)
  }, [group.title])

  return (
    <div className="drag-handle flex items-center gap-2 px-3 py-2.5 rounded-t-2xl border-b border-[var(--border)] select-none bg-[var(--surface-secondary)] cursor-grab active:cursor-grabbing">
      <DotsSixVerticalIcon size={14} className="flex-shrink-0 text-[var(--muted)] pointer-events-none" />

      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitTitle}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitTitle()
            if (e.key === 'Escape') {
              setDraft(group.title)
              setEditing(false)
            }
          }}
          onPointerDown={(e) => e.stopPropagation()}
          autoFocus
          className="flex-1 min-w-0 text-sm font-semibold bg-transparent border-none outline-none text-[var(--foreground)] border-b border-[var(--accent)] pb-px nodrag nopan"
        />
      ) : (
        <span
          className="flex-1 text-sm font-semibold text-[var(--foreground)] truncate cursor-text hover:text-[var(--accent)] transition-colors nodrag nopan"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={startEditing}
          title="Clique para editar"
        >
          {group.title}
        </span>
      )}

      <div className="nodrag nopan" onPointerDown={(e) => e.stopPropagation()}>
        <Button
          variant="ghost"
          size="sm"
          isIconOnly
          className="text-[var(--muted)] hover:text-[var(--danger)]"
          onPress={() => removeGroup(group.id)}
        >
          <TrashIcon size={13} />
        </Button>
      </div>
    </div>
  )
})
