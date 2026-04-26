import { memo, useState, useCallback } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button, Chip } from '@heroui/react'
import { DotsSixVerticalIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import type { Clue } from '../../types'
import { useInvestigationStore } from '../../store/investigationStore'
import { ClueEditorModal } from './ClueEditorModal'
import { ClueMediaPreview } from './ClueMediaPreview'

interface Props {
  clue: Clue
  groupId: string
}

type ChipColor = 'default' | 'danger' | 'success' | 'warning' | 'accent'

const CHIP_COLORS: Record<string, ChipColor> = {
  text: 'default',
  image: 'accent',
  video: 'success',
  audio: 'warning',
}

const TYPE_LABELS: Record<string, string> = {
  text: 'texto',
  image: 'imagem',
  video: 'vídeo',
  audio: 'áudio',
}

export const ClueCard = memo(function ClueCard({ clue, groupId }: Props) {
  const { updateClue, removeClue } = useInvestigationStore()
  const [editOpen, setEditOpen] = useState(false)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: clue.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const handleSave = useCallback(
    (updates: Partial<Omit<Clue, 'id'>>) => {
      updateClue(groupId, clue.id, updates)
    },
    [groupId, clue.id, updateClue],
  )

  const handleRemove = useCallback(() => {
    removeClue(groupId, clue.id)
  }, [groupId, clue.id, removeClue])

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        data-clue-card={clue.id}
        className="group/card relative flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3 hover:border-[var(--border)]/80 transition-colors"
      >
        <button
          {...listeners}
          className="mt-0.5 flex-shrink-0 cursor-grab active:cursor-grabbing text-[var(--muted)] hover:text-[var(--foreground)]"
          style={{ touchAction: 'none' }}
          aria-label="Arrastar pista"
        >
          <DotsSixVerticalIcon size={15} />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <Chip
              color={CHIP_COLORS[clue.type] ?? 'default'}
              variant="soft"
              size="sm"
              className="text-[10px] uppercase tracking-wide"
            >
              {TYPE_LABELS[clue.type]}
            </Chip>
          </div>
          <p className="text-sm font-medium text-[var(--foreground)] leading-snug line-clamp-2">
            {clue.title || 'Sem título'}
          </p>
          {clue.type === 'text' && clue.content && (
            <p className="mt-1 text-xs text-[var(--muted)] line-clamp-2">{clue.content}</p>
          )}
          {clue.type !== 'text' && clue.content && (
            <ClueMediaPreview type={clue.type} content={clue.content} />
          )}
        </div>

        <div className="flex-shrink-0 flex flex-col gap-1 opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            isIconOnly
            onPress={() => setEditOpen(true)}
          >
            <PencilSimpleIcon size={13} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            isIconOnly
            className="hover:text-[var(--danger)]"
            onPress={handleRemove}
          >
            <TrashIcon size={13} />
          </Button>
        </div>
      </div>

      <ClueEditorModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        clue={clue}
        groupId={groupId}
        onSave={handleSave}
      />
    </>
  )
})
