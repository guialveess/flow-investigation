import { memo, useCallback } from 'react'
import { Handle, Position } from '@xyflow/react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Button } from '@heroui/react'
import { PlusIcon } from '@phosphor-icons/react'
import type { Group } from '../../types'
import { useInvestigationStore } from '../../store/investigationStore'
import { ClueCard } from '../clue/ClueCard'
import { GroupHeader } from './GroupHeader'

interface Props {
  data: Group
  selected?: boolean
}

export const GroupNode = memo(function GroupNode({ data: group, selected }: Props) {
  const { addClue } = useInvestigationStore()
  const { setNodeRef, isOver } = useDroppable({ id: `group-${group.id}` })

  const handleAddClue = useCallback(() => {
    addClue(group.id, { type: 'text', title: 'Nova Pista', content: '' })
  }, [group.id, addClue])

  return (
    <div
      className={[
        'rounded-2xl border bg-[var(--surface)] flex flex-col w-72',
        selected ? 'ring-2 ring-[#FF8289]/50 border-[#FF8289]/30' : 'border-[var(--border)]',
        isOver ? 'ring-2 ring-[var(--accent)]/40 border-[var(--accent)]/30' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-[#FF8289] !border-2 !border-[var(--surface)]"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-[#FF8289] !border-2 !border-[var(--surface)]"
      />

      <GroupHeader group={group} />

      <div ref={setNodeRef} className="flex flex-col gap-2 p-3 min-h-16 nodrag nopan">
        <SortableContext items={group.clues.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {group.clues.map((clue) => (
            <ClueCard key={clue.id} clue={clue} groupId={group.id} />
          ))}
        </SortableContext>
      </div>

      <div className="px-3 pb-3 nodrag nopan">
        <Button
          variant="ghost"
          size="sm"
          fullWidth
          className="text-[var(--muted)] justify-center"
          onPress={handleAddClue}
        >
          <PlusIcon size={14} />
          Adicionar Pista
        </Button>
      </div>
    </div>
  )
})
