export type ClueType = 'text' | 'image' | 'video' | 'audio'

export interface Position {
  x: number
  y: number
}

export interface Clue {
  id: string
  type: ClueType
  title: string
  content: string
}

export interface Group {
  id: string
  title: string
  position: Position
  clues: Clue[]
}

export interface Connection {
  id: string
  fromGroupId: string
  toGroupId: string
}

export interface HistorySnapshot {
  groups: Group[]
  connections: Connection[]
}
