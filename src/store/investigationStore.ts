import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { Clue, Connection, Group, HistorySnapshot, Position } from '../types'

const MAX_HISTORY = 50
export const MAX_GROUPS = 30

interface InvestigationStore {
  groups: Group[]
  connections: Connection[]
  past: HistorySnapshot[]
  future: HistorySnapshot[]
  canUndo: boolean
  canRedo: boolean

  addGroup: (title: string, position?: Position) => void
  updateGroupTitle: (groupId: string, title: string) => void
  updateGroupPosition: (groupId: string, position: Position) => void
  removeGroup: (groupId: string) => void

  addClue: (groupId: string, clue: Omit<Clue, 'id'>) => void
  updateClue: (groupId: string, clueId: string, updates: Partial<Omit<Clue, 'id'>>) => void
  removeClue: (groupId: string, clueId: string) => void
  moveClue: (clueId: string, fromGroupId: string, toGroupId: string, toIndex: number) => void

  connectGroups: (fromGroupId: string, toGroupId: string) => void
  removeConnection: (connectionId: string) => void

  undo: () => void
  redo: () => void

  exportToJSON: () => string
}

function snapshot(groups: Group[], connections: Connection[]): HistorySnapshot {
  return {
    groups: structuredClone(groups),
    connections: structuredClone(connections),
  }
}

function withHistory(
  state: InvestigationStore,
  patch: Partial<Pick<InvestigationStore, 'groups' | 'connections'>>,
): Partial<InvestigationStore> {
  const snap = snapshot(state.groups, state.connections)
  const past = [...state.past, snap].slice(-MAX_HISTORY)
  return { ...patch, past, future: [], canUndo: true, canRedo: false }
}

export const useInvestigationStore = create<InvestigationStore>((set, get) => ({
  groups: [],
  connections: [],
  past: [],
  future: [],
  canUndo: false,
  canRedo: false,

  addGroup: (title, position) => {
    set((s) => {
      if (s.groups.length >= MAX_GROUPS) return {}
      const pos = position ?? {
        x: 80 + Math.random() * 300,
        y: 80 + Math.random() * 200,
      }
      const newGroup: Group = { id: nanoid(), title, position: pos, clues: [] }
      return withHistory(s, { groups: [...s.groups, newGroup] })
    })
  },

  updateGroupTitle: (groupId, title) => {
    set((s) =>
      withHistory(s, {
        groups: s.groups.map((g) => (g.id === groupId ? { ...g, title } : g)),
      }),
    )
  },

  updateGroupPosition: (groupId, position) => {
    set((s) => ({
      groups: s.groups.map((g) => (g.id === groupId ? { ...g, position } : g)),
    }))
  },

  removeGroup: (groupId) => {
    set((s) =>
      withHistory(s, {
        groups: s.groups.filter((g) => g.id !== groupId),
        connections: s.connections.filter(
          (c) => c.fromGroupId !== groupId && c.toGroupId !== groupId,
        ),
      }),
    )
  },

  addClue: (groupId, clue) => {
    const newClue: Clue = { id: nanoid(), ...clue }
    set((s) =>
      withHistory(s, {
        groups: s.groups.map((g) =>
          g.id === groupId ? { ...g, clues: [...g.clues, newClue] } : g,
        ),
      }),
    )
  },

  updateClue: (groupId, clueId, updates) => {
    set((s) =>
      withHistory(s, {
        groups: s.groups.map((g) =>
          g.id === groupId
            ? { ...g, clues: g.clues.map((c) => (c.id === clueId ? { ...c, ...updates } : c)) }
            : g,
        ),
      }),
    )
  },

  removeClue: (groupId, clueId) => {
    set((s) =>
      withHistory(s, {
        groups: s.groups.map((g) =>
          g.id === groupId ? { ...g, clues: g.clues.filter((c) => c.id !== clueId) } : g,
        ),
      }),
    )
  },

  moveClue: (clueId, fromGroupId, toGroupId, toIndex) => {
    set((s) => {
      const srcGroup = s.groups.find((g) => g.id === fromGroupId)
      const clue = srcGroup?.clues.find((c) => c.id === clueId)
      if (!srcGroup || !clue) return {}

      let groups: Group[]
      if (fromGroupId === toGroupId) {
        const clues = srcGroup.clues.filter((c) => c.id !== clueId)
        const insertAt = Math.min(toIndex, clues.length)
        clues.splice(insertAt, 0, clue)
        groups = s.groups.map((g) => (g.id === fromGroupId ? { ...g, clues } : g))
      } else {
        groups = s.groups.map((g) => {
          if (g.id === fromGroupId) return { ...g, clues: g.clues.filter((c) => c.id !== clueId) }
          if (g.id === toGroupId) {
            const clues = [...g.clues]
            clues.splice(Math.min(toIndex, clues.length), 0, clue)
            return { ...g, clues }
          }
          return g
        })
      }

      return withHistory(s, { groups })
    })
  },

  connectGroups: (fromGroupId, toGroupId) => {
    set((s) => {
      if (fromGroupId === toGroupId) return {}
      const exists = s.connections.some(
        (c) => c.fromGroupId === fromGroupId && c.toGroupId === toGroupId,
      )
      if (exists) return {}
      const newConn: Connection = { id: nanoid(), fromGroupId, toGroupId }
      return withHistory(s, { connections: [...s.connections, newConn] })
    })
  },

  removeConnection: (connectionId) => {
    set((s) =>
      withHistory(s, {
        connections: s.connections.filter((c) => c.id !== connectionId),
      }),
    )
  },

  undo: () => {
    set((s) => {
      if (s.past.length === 0) return {}
      const previous = s.past[s.past.length - 1]
      const future = [snapshot(s.groups, s.connections), ...s.future].slice(0, MAX_HISTORY)
      return {
        groups: previous.groups,
        connections: previous.connections,
        past: s.past.slice(0, -1),
        future,
        canUndo: s.past.length > 1,
        canRedo: true,
      }
    })
  },

  redo: () => {
    set((s) => {
      if (s.future.length === 0) return {}
      const next = s.future[0]
      const past = [...s.past, snapshot(s.groups, s.connections)].slice(-MAX_HISTORY)
      return {
        groups: next.groups,
        connections: next.connections,
        past,
        future: s.future.slice(1),
        canUndo: true,
        canRedo: s.future.length > 1,
      }
    })
  },

  exportToJSON: () => {
    const { groups, connections } = get()
    return JSON.stringify({ groups, connections }, null, 2)
  },
}))
