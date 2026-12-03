import { useState, type CSSProperties, type ReactNode } from 'react'
import { ChevronDown, Info, SlidersHorizontal } from 'lucide-react'

const blurTypes = ['Gaussian Blur', 'Pixelation', 'Solid Mask']

export function InspectorPanel() {
  const [autoDetect, setAutoDetect] = useState(true)
  const [showBoxes, setShowBoxes] = useState(true)
  const [blurType, setBlurType] = useState(blurTypes[0])
  const [intensity, setIntensity] = useState(55)
  const [padding, setPadding] = useState(12)

  return (
    <aside className="inspector-panel">
      <div className="inspector-heading">
        <div>
          <span className="eyebrow">CONTROLS</span>
          <h2>Inspector</h2>
        </div>
        <button
          className="icon-button"
          type="button"
          aria-label="Inspector controls"
          title="Inspector controls"
        >
          <SlidersHorizontal size={17} />
        </button>
      </div>

      <InspectorSection title="Face Detection" step="01">
        <ToggleRow
          label="Auto Detect"
          checked={autoDetect}
          onChange={setAutoDetect}
        />
        <ToggleRow
          label="Show Detection Boxes"
          checked={showBoxes}
          onChange={setShowBoxes}
        />
        <div className="detection-status">
          <div className="status-heading">
            <span>Detection Status</span>
            <Info size={13} />
          </div>
          <div className="status-value">
            <span className="status-dot status-dot-muted" />
            Not started
          </div>
          <p>Face detection is not implemented yet.</p>
        </div>
      </InspectorSection>

      <InspectorSection title="Blur Settings" step="02">
        <label className="field-label" htmlFor="blur-type">
          Blur Type
        </label>
        <div className="select-wrap">
          <select
            id="blur-type"
            value={blurType}
            onChange={(event) => setBlurType(event.target.value)}
          >
            {blurTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
          <ChevronDown size={15} />
        </div>
        <SliderRow
          label="Blur Intensity"
          value={intensity}
          min={0}
          max={100}
          onChange={setIntensity}
          unit="%"
        />
        <SliderRow
          label="Blur Padding"
          value={padding}
          min={0}
          max={40}
          onChange={setPadding}
          unit="px"
        />
      </InspectorSection>

      <InspectorSection title="Processing" step="03">
        <div className="processing-topline">
          <span>Progress</span>
          <span className="progress-value">0%</span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Processing progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          <span />
        </div>
        <div className="processing-status">
          <span className="status-dot status-dot-muted" />
          <span>Processing is not available yet.</span>
        </div>
      </InspectorSection>

      <div className="inspector-note">
        <Info size={14} />
        <span>Controls are a preview and do not process media yet.</span>
      </div>
    </aside>
  )
}

function InspectorSection({
  title,
  step,
  children,
}: {
  title: string
  step: string
  children: ReactNode
}) {
  return (
    <section className="inspector-section">
      <div className="section-title">
        <span>{step}</span>
        <h3>{title}</h3>
      </div>
      <div className="section-content">{children}</div>
    </section>
  )
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="toggle-row">
      <span>{label}</span>
      <input
        className="toggle-input"
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="toggle-switch" aria-hidden="true">
        <span />
      </span>
    </label>
  )
}

function SliderRow({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  unit: string
  onChange: (value: number) => void
}) {
  return (
    <div className="slider-control">
      <div className="slider-label">
        <label>{label}</label>
        <span>{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        style={
          {
            '--range-progress': `${((value - min) / (max - min)) * 100}%`,
          } as CSSProperties
        }
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={label}
      />
    </div>
  )
}
