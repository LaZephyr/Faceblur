import {
  ArrowUpRight,
  Clapperboard,
  Clock3,
  ImagePlus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type { NavigationPage } from '../components/Sidebar'

interface DashboardProps {
  onNavigate: (page: NavigationPage) => void
  onImport: () => void
}

export function Dashboard({ onNavigate, onImport }: DashboardProps) {
  return (
    <div className="dashboard-page">
      <div className="dashboard-greeting">
        <div>
          <span className="eyebrow">YOUR CREATIVE SPACE</span>
          <h1>Good to see you.</h1>
          <p>Choose a workspace to continue protecting your media.</p>
        </div>
        <div className="dashboard-mark">
          <Sparkles size={20} />
        </div>
      </div>

      <section className="dashboard-hero">
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="hero-badge">
            <ShieldCheck size={14} />
            PRIVATE & LOCAL
          </div>
          <h2>Your media stays yours.</h2>
          <p>
            FaceBlur Studio is built for a more private workflow. Start by
            bringing in an image or video.
          </p>
          <button className="button button-primary" onClick={onImport}>
            <ImagePlus size={16} />
            Import media
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-art-card hero-art-card-back">
            <Clapperboard size={25} />
          </div>
          <div className="hero-art-card hero-art-card-front">
            <ImagePlus size={28} />
          </div>
          <span className="hero-art-spark hero-art-spark-one">✦</span>
          <span className="hero-art-spark hero-art-spark-two">✧</span>
        </div>
      </section>

      <div className="dashboard-section-heading">
        <div>
          <span className="eyebrow">GET STARTED</span>
          <h2>Choose your workspace</h2>
        </div>
        <span className="section-caption">TOOLS ARE IN EARLY ACCESS</span>
      </div>
      <div className="workspace-cards">
        <button
          className="workspace-card"
          onClick={() => onNavigate('image-editor')}
        >
          <div className="workspace-card-icon image-card-icon">
            <ImagePlus size={19} />
          </div>
          <div className="workspace-card-copy">
            <strong>Image Editor</strong>
            <span>Import and preview image files</span>
          </div>
          <ArrowUpRight size={17} className="workspace-card-arrow" />
        </button>
        <button
          className="workspace-card"
          onClick={() => onNavigate('video-editor')}
        >
          <div className="workspace-card-icon video-card-icon">
            <Clapperboard size={19} />
          </div>
          <div className="workspace-card-copy">
            <strong>Video Editor</strong>
            <span>Preview video files</span>
          </div>
          <ArrowUpRight size={17} className="workspace-card-arrow" />
        </button>
      </div>

      <div className="dashboard-footer-note">
        <Clock3 size={15} />
        <span>Recent projects will appear here as you work.</span>
      </div>
    </div>
  )
}
