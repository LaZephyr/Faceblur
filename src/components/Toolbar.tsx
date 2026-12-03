import { ArrowDownToLine, ChevronDown, Import, Redo2, Undo2 } from 'lucide-react'

interface ToolbarProps {
  projectName: string
  onImport: () => void
}

export function Toolbar({ projectName, onImport }: ToolbarProps) {
  return (
    <header className="topbar">
      <div className="project-title">
        <span className="project-label">PROJECT</span>
        <button className="project-name" type="button" title={projectName}>
          <span>{projectName}</span>
          <ChevronDown size={14} />
        </button>
      </div>

      <div className="toolbar-actions">
        <button
          className="icon-button toolbar-history"
          type="button"
          aria-label="Undo"
          title="Undo (not available yet)"
          disabled
        >
          <Undo2 size={17} />
        </button>
        <button
          className="icon-button toolbar-history"
          type="button"
          aria-label="Redo"
          title="Redo (not available yet)"
          disabled
        >
          <Redo2 size={17} />
        </button>
        <span className="toolbar-divider" />
        <button
          className="button button-secondary import-top-button"
          type="button"
          onClick={onImport}
        >
          <Import size={16} />
          <span>Import Media</span>
        </button>
        <button
          className="button button-primary export-button"
          type="button"
          disabled
          title="Export is not available yet"
        >
          <ArrowDownToLine size={16} />
          <span>Export</span>
        </button>
      </div>
    </header>
  )
}
