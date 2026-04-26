import { memo, useState, useCallback, useEffect, type ComponentType } from 'react'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponentType = ComponentType<any>
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  type Connection,
  type Node,
  type Edge,
  type OnNodeDrag,
  type MarkerType,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { Chip } from '@heroui/react'
import { DotsSixVerticalIcon } from '@phosphor-icons/react'
import { useInvestigationStore } from '../../store/investigationStore'
import { GroupNode } from '../group/GroupNode'
import type { Group, Clue } from '../../types'

const nodeTypes: Record<string, AnyComponentType> = { groupNode: GroupNode }

const EDGE_DEFAULTS = {
  style: { stroke: '#FF8289', strokeWidth: 2, strokeDasharray: '6 3' },
  markerEnd: { type: 'arrowclosed' as MarkerType, color: '#FF8289' },
  animated: true,
}

function groupToNode(g: Group): Node {
  return { id: g.id, type: 'groupNode', position: g.position, data: g as unknown as Record<string, unknown> }
}

function connToEdge(c: { id: string; fromGroupId: string; toGroupId: string }): Edge {
  return { id: c.id, source: c.fromGroupId, target: c.toGroupId, ...EDGE_DEFAULTS }
}

const DragCluePreview = memo(function DragCluePreview({ clue }: { clue: Clue }) {
  return (
    <div className="flex items-start gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xl w-72 opacity-90 rotate-1 pointer-events-none">
      <DotsSixVerticalIcon size={15} className="mt-0.5 text-[var(--muted)] shrink-0" />
      <div className="flex-1 min-w-0">
        <Chip size="sm" variant="soft" className="mb-1.5 text-[10px]">
          {clue.type}
        </Chip>
        <p className="text-sm font-medium text-[var(--foreground)] line-clamp-2">{clue.title}</p>
      </div>
    </div>
  )
})

export function FlowCanvas() {
  const groups = useInvestigationStore((s) => s.groups)
  const connections = useInvestigationStore((s) => s.connections)
  const updateGroupPosition = useInvestigationStore((s) => s.updateGroupPosition)
  const connectGroups = useInvestigationStore((s) => s.connectGroups)
  const removeConnection = useInvestigationStore((s) => s.removeConnection)
  const removeGroup = useInvestigationStore((s) => s.removeGroup)
  const moveClue = useInvestigationStore((s) => s.moveClue)

  const [nodes, setNodes, onNodesChange] = useNodesState(groups.map(groupToNode))
  const [edges, setEdges, onEdgesChange] = useEdgesState(connections.map(connToEdge))

  useEffect(() => {
    setNodes((nds) =>
      groups.map((g) => {
        const existing = nds.find((n) => n.id === g.id)
        return { ...groupToNode(g), selected: existing?.selected ?? false }
      }),
    )
  }, [groups, setNodes])

  useEffect(() => {
    setEdges(connections.map(connToEdge))
  }, [connections, setEdges])

  const onNodeDragStop: OnNodeDrag = useCallback(
    (_event, node) => updateGroupPosition(node.id, node.position),
    [updateGroupPosition],
  )

  const onConnect = useCallback(
    ({ source, target }: Connection) => {
      if (source && target) connectGroups(source, target)
    },
    [connectGroups],
  )

  const onEdgesDelete = useCallback(
    (deleted: Edge[]) => deleted.forEach((e) => removeConnection(e.id)),
    [removeConnection],
  )

  const onNodesDelete = useCallback(
    (deleted: Node[]) => deleted.forEach((n) => removeGroup(n.id)),
    [removeGroup],
  )

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 300, tolerance: 8 } }),
  )
  const [activeDragClue, setActiveDragClue] = useState<Clue | null>(null)

  const findClueGroup = useCallback(
    (clueId: string) => {
      for (const g of groups) {
        const clue = g.clues.find((c) => c.id === clueId)
        if (clue) return { clue, group: g }
      }
      return null
    },
    [groups],
  )

  const onDragStart = useCallback(
    ({ active }: DragStartEvent) => {
      const found = findClueGroup(active.id as string)
      if (found) setActiveDragClue(found.clue)
    },
    [findClueGroup],
  )

  const onDragEnd = useCallback(
    ({ active, over }: DragEndEvent) => {
      setActiveDragClue(null)
      if (!over || active.id === over.id) return

      const activeId = active.id as string
      const overId = over.id as string
      const src = findClueGroup(activeId)
      if (!src) return

      if (overId.startsWith('group-')) {
        const targetGroupId = overId.slice(6)
        const tg = groups.find((g) => g.id === targetGroupId)
        if (tg) moveClue(activeId, src.group.id, targetGroupId, tg.clues.length)
        return
      }

      for (const g of groups) {
        const idx = g.clues.findIndex((c) => c.id === overId)
        if (idx !== -1) {
          moveClue(activeId, src.group.id, g.id, idx)
          return
        }
      }
    },
    [findClueGroup, groups, moveClue],
  )

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeDragStop={onNodeDragStop}
        onConnect={onConnect}
        onEdgesDelete={onEdgesDelete}
        onNodesDelete={onNodesDelete}
        nodeTypes={nodeTypes}
        colorMode="dark"
        deleteKeyCode={['Backspace', 'Delete']}
        connectionRadius={50}
        fitView
      >
        <Background color="#3f3f46" gap={24} />
        <Controls />
      </ReactFlow>
      <DragOverlay dropAnimation={null}>
        {activeDragClue && <DragCluePreview clue={activeDragClue} />}
      </DragOverlay>
    </DndContext>
  )
}
