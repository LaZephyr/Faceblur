import {
  Clapperboard,
  Clock3,
  Files,
  LayoutDashboard,
  Settings2,
  Shield,
  Sparkles,
} from 'lucide-react'

export type NavigationPage =
  | 'dashboard'
  | 'image-editor'
  | 'video-editor'
  | 'batch'
  | 'history'
  | 'settings'

interface SidebarProps {
  activePage: NavigationPage
  onNavigate: (page: NavigationPage) => void
}

const navigationItems: {
  id: NavigationPage
  label: string
  icon: typeof LayoutDashboard
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'image-editor', label: 'Image Editor', icon: Sparkles },
  { id: 'video-editor', label: 'Video Editor', icon: Clapperboard },
  { id: 'batch', label: 'Batch Processing', icon: Files },
  { id: 'history', label: 'History', icon: Clock3 },
  { id: 'settings', label: 'Settings', icon: Settings2 },
]

export function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <Shield size={20} strokeWidth={2.2} />
          <span />
        </div>
        <div className="brand-copy">
          <strong>FaceBlur</strong>
          <span>STUDIO</span>
        </div>
      </div>

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="main-navigation" aria-label="Main navigation">
        {navigationItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item${activePage === id ? ' is-active' : ''}`}
            onClick={() => onNavigate(id)}
            aria-current={activePage === id ? 'page' : undefined}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
            {id === 'batch' && <span className="nav-soon">SOON</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="privacy-card">
          <div className="privacy-icon">
            <Shield size={15} />
          </div>
          <div>
            <strong>Private by design</strong>
            <span>Your files stay on device</span>
          </div>
        </div>
        <div className="sidebar-version">
          <span className="status-dot" />
          FaceBlur Studio <span>·</span> v1.0
        </div>
      </div>
    </aside>
  )
}
