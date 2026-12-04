import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  ChevronDown,
  Info,
  LoaderCircle,
  ScanFace,
  SlidersHorizontal,
} from 'lucide-react'

const blurTypes = ['Gaussian Blur', 'Pixelation', 'Solid Mask']

interface DetectionControls {
  status: 'idle' | 'loading' | 'complete' | 'error'
  count: number
  error?: string
  canDetect: boolean
  showBoxes: boolean
  confidenceThreshold: number
  onDetect: () => void
  onShowBoxesChange: (show: boolean) => void
  onConfidenceThresholdChange: (threshold: number) => void
}

export function InspectorPanel({
  detection,
}: {
  detection?: DetectionControls
}) {
  const [localShowBoxes, setLocalShowBoxes] = useState(true)
  const [blurType, setBlurType] = useState(blurTypes[0])
  const [intensity, setIntensity] = useState(55)
  const [padding, setPadding] = useState(12)
  const showBoxes = detection?.showBoxes ?? localShowBoxes
  const detectionStatus =
    detection?.status === 'loading'
      ? 'Detecting faces...'
      : detection?.status === 'error'
        ? 'Detection failed'
        : detection?.status === 'complete'
          ? detection.count === 0
            ? 'No faces found'
            : `${detection.count} ${detection.count === 1 ? 'face' : 'faces'} detected`
          : 'Not started'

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
        <button
          className="button button-secondary detection-run-button"
          type="button"
          onClick={detection?.onDetect}
          disabled={!detection || !detection.canDetect || detection.status === 'loading'}
        >
          {detection?.status === 'loading' ? (
            <LoaderCircle className="detection-spinner" size={15} />
          ) : (
            <ScanFace size={15} />
          )}
          {detection?.status === 'loading' ? 'Detecting...' : 'Auto Detect'}
        </button>
        <ToggleRow
          label="Show Detection Boxes"
          checked={showBoxes}
          onChange={(checked) => {
            if (detection) detection.onShowBoxesChange(checked)
            else setLocalShowBoxes(checked)
          }}
        />
        {detection && (
          <SliderRow
            label="Confidence Threshold"
            value={Math.round(detection.confidenceThreshold * 100)}
            min={10}
            max={90}
            step={5}
            onChange={(value) =>
              detection.onConfidenceThresholdChange(value / 100)
            }
            unit="%"
          />
        )}
        <div className="detection-status">
          <div className="status-heading">
            <span>Detection Status</span>
            <Info size={13} />
          </div>
          <div className="status-value">
            <span
              className={`status-dot${detection?.status === 'complete' ? '' : ' status-dot-muted'}`}
            />
            {detectionStatus}
          </div>
          {detection?.error ? (
            <p className="detection-error" role="alert">{detection.error}</p>
          ) : detection?.status === 'complete' && detection.count === 0 ? (
            <p>No faces were found in this image.</p>
          ) : detection?.status === 'complete' ? (
            <p>Confidence scores are shown on the detection boxes.</p>
          ) : detection?.status === 'idle' && !detection.canDetect ? (
            <p>Import an image to run local face detection.</p>
          ) : (
            <p>Detection runs locally on this device.</p>
          )}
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
  step = 1,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  unit: string
  step?: number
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
        step={step}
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
