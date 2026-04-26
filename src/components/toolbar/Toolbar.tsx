import { memo, useCallback, useRef } from 'react'
import { Button } from '@heroui/react'
import {
  PlusIcon,
  ArrowCounterClockwiseIcon,
  ArrowClockwiseIcon,
  DownloadSimpleIcon,
} from '@phosphor-icons/react'
import { useInvestigationStore, MAX_GROUPS } from '../../store/investigationStore'

export const Toolbar = memo(function Toolbar() {
  const { addGroup, undo, redo, canUndo, canRedo, exportToJSON, groups } = useInvestigationStore()
  const lastAddRef = useRef(0)

  const handleAddGroup = useCallback(() => {
    const now = Date.now()
    if (now - lastAddRef.current < 500) return
    lastAddRef.current = now
    addGroup('Nova Categoria')
  }, [addGroup])

  const atGroupLimit = groups.length >= MAX_GROUPS

  const handleExport = useCallback(() => {
    const json = exportToJSON()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'investigacao.json'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }, [exportToJSON])

  return (
    <header className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 border-b border-[var(--border)] bg-[var(--surface)] shrink-0 z-20 overflow-x-auto">
      <svg
        width="44"
        height="28"
        viewBox="0 0 44 28"
        fill="none"
        className="shrink-0 hidden sm:block mr-1 sm:mr-2"
        aria-label="Investigation Board"
      >
        <path
          d="M2 14 C10 3 34 3 42 14 C34 25 10 25 2 14Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
          className="text-[var(--foreground)]"
        />
        <circle cx="22" cy="14" r="7.5" stroke="currentColor" strokeWidth="1.2" className="text-[var(--foreground)]" />
        <line x1="22" y1="6.5" x2="22" y2="8.2" stroke="currentColor" strokeWidth="1" strokeLinecap="round" className="text-[var(--muted)]" />
        <line x1="22" y1="19.8" x2="22" y2="21.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" className="text-[var(--muted)]" />
        <line x1="14.5" y1="14" x2="16.2" y2="14" stroke="currentColor" strokeWidth="1" strokeLinecap="round" className="text-[var(--muted)]" />
        <line x1="27.8" y1="14" x2="29.5" y2="14" stroke="currentColor" strokeWidth="1" strokeLinecap="round" className="text-[var(--muted)]" />
        <circle cx="22" cy="14" r="3.2" fill="#FF8289" />
        <circle cx="23.8" cy="12.2" r="1.1" fill="white" fillOpacity="0.35" />
      </svg>

      <div className="h-5 w-px bg-[var(--border)] shrink-0 hidden sm:block" />

      <Button variant="primary" size="sm" onPress={handleAddGroup} isDisabled={atGroupLimit} className="shrink-0">
        <PlusIcon size={14} weight="bold" />
        <span className="hidden sm:inline">{atGroupLimit ? `Limite (${MAX_GROUPS})` : 'Novo Grupo'}</span>
      </Button>

      <div className="h-5 w-px bg-[var(--border)] shrink-0" />

      <button
        onClick={undo}
        disabled={!canUndo}
        aria-label="Desfazer (Ctrl+Z)"
        className="flex items-center justify-center w-8 h-8 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-secondary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
      >
        <ArrowCounterClockwiseIcon size={16} />
      </button>

      <button
        onClick={redo}
        disabled={!canRedo}
        aria-label="Refazer (Ctrl+Y)"
        className="flex items-center justify-center w-8 h-8 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-secondary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
      >
        <ArrowClockwiseIcon size={16} />
      </button>

      <div className="flex-1 min-w-0" />

      <Button variant="outline" size="sm" onPress={handleExport} className="shrink-0">
        <DownloadSimpleIcon size={14} />
        <span className="hidden sm:inline">Exportar JSON</span>
      </Button>
    </header>
  )
})
