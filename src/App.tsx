import { useEffect } from 'react'
import { Toolbar } from './components/toolbar/Toolbar'
import { FlowCanvas } from './components/canvas/FlowCanvas'
import { useInvestigationStore } from './store/investigationStore'

export default function App() {
  const { undo, redo } = useInvestigationStore()

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [undo, redo])

  return (
    <div className="flex flex-col h-full w-full bg-background text-foreground">
      <Toolbar />
      <div className="flex-1 overflow-hidden">
        <FlowCanvas />
      </div>
    </div>
  )
}
