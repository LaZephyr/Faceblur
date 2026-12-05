import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  ChevronDown,
  Download,
  Info,
  LoaderCircle,
  RotateCcw,
  ScanFace,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import type { BlurType } from '../services/blurService'
import type { FaceDetectionResult, ImageExportFormat } from '../types'

const blurTypes: { value: BlurType; label: string }[] = [
  { value: 'gaussian', label: 'Gaussian Blur' },
  { value: 'pixelation', label: 'Pixelation' },
  { value: 'solid-mask', label: 'Solid Mask' },
]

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
  faces: FaceDetectionResult[]
  onFaceToggle: (faceId: string) => void
  onSelectAll: () => void
  onDeselectAll: () => void
}

interface BlurControls {
  type: BlurType
  intensity: number
  padding: number
  onTypeChange: (type: BlurType) => void
  onIntensityChange: (value: number) => void
  onPaddingChange: (value: number) => void
  status: 'idle' | 'loading' | 'complete' | 'error'
  error?: string
  canProcess: boolean
  canExport: boolean
  exportFormat: ImageExportFormat
  onExportFormatChange: (format: ImageExportFormat) => void
  onProcess: () => void
  onReset: () => void
  onExport: () => void
}

export function InspectorPanel({
  detection,
  blur,
}: {
  detection?: DetectionControls
  blur?: BlurControls
}) {
  const [localShowBoxes, setLocalShowBoxes] = useState(true)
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

      {detection && (
        <InspectorSection title="Detected Faces" step="02">
          <div className="face-selection-toolbar">
            <button
              className="button button-secondary"
              type="button"
              onClick={detection.onSelectAll}
              disabled={detection.faces.length === 0}
            >
              Select All
            </button>
            <button
              className="button button-secondary"
              type="button"
              onClick={detection.onDeselectAll}
              disabled={detection.faces.length === 0}
            >
              Deselect All
            </button>
          </div>
          <div className="face-selection-count" aria-live="polite">
            Selected: {detection.faces.filter((face) => face.isSelected).length} / Total: {detection.faces.length}
          </div>
          {detection.faces.length > 0 ? (
            <div className="face-list" aria-label="Detected face selection">
              {detection.faces.map((face, index) => (
                <label className="face-list-row" key={face.id}>
                  <input
                    type="checkbox"
                    checked={face.isSelected}
                    onChange={() => detection.onFaceToggle(face.id)}
                    aria-label={`Select Face ${index + 1}`}
                  />
                  <span className="face-list-details">
                    <span className="face-list-name">Face {index + 1}</span>
                    <span className="face-list-confidence">
                      {Math.round(face.confidence * 100)}% confidence
                    </span>
                  </span>
                  <span
                    className={`face-selection-status${face.isSelected ? ' is-selected' : ''}`}
                  >
                    {face.isSelected ? 'Selected' : 'Excluded'}
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <p className="face-list-empty">
              {detection.status === 'complete'
                ? 'No faces were detected.'
                : 'Run face detection to select faces.'}
            </p>
          )}
        </InspectorSection>
      )}

      <InspectorSection title="Blur Settings" step={detection ? '03' : '02'}>
        <label className="field-label" htmlFor="blur-type">
          Blur Type
        </label>
        <div className="select-wrap">
          <select
            id="blur-type"
            value={blur?.type ?? 'gaussian'}
            onChange={(event) => {
              const selectedType = blurTypes.find(
                ({ value }) => value === event.target.value,
              )
              if (selectedType) blur?.onTypeChange(selectedType.value)
            }}
            disabled={!blur}
          >
            {blurTypes.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <ChevronDown size={15} />
        </div>
        <SliderRow
          label="Blur Intensity"
          value={blur?.intensity ?? 55}
          min={0}
          max={100}
          onChange={(value) => blur?.onIntensityChange(value)}
          unit="%"
          disabled={!blur}
        />
        <SliderRow
          label="Blur Padding"
          value={blur?.padding ?? 12}
          min={0}
          max={40}
          onChange={(value) => blur?.onPaddingChange(value)}
          unit="px"
          disabled={!blur}
        />
      </InspectorSection>

      <InspectorSection title="Processing" step={detection ? '04' : '03'}>
        <button
          className="button button-primary processing-button"
          type="button"
          onClick={blur?.onProcess}
          disabled={!blur?.canProcess || blur.status === 'loading'}
        >
          {blur?.status === 'loading' ? (
            <LoaderCircle className="detection-spinner" size={15} />
          ) : (
            <Sparkles size={15} />
          )}
          {blur?.status === 'loading' ? 'Processing...' : 'Auto Blur'}
        </button>
        <div className="processing-actions">
          <button
            className="button button-secondary"
            type="button"
            onClick={blur?.onReset}
            disabled={!blur || (blur.status === 'idle' && !blur.canExport)}
          >
            <RotateCcw size={14} />
            Reset
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={blur?.onExport}
            disabled={!blur?.canExport || blur.status === 'loading'}
          >
            <Download size={14} />
            Export
          </button>
        </div>
        <label className="field-label" htmlFor="export-format">Export Format</label>
        <div className="select-wrap">
          <select
            id="export-format"
            value={blur?.exportFormat ?? 'png'}
            onChange={(event) => {
              const format = (['png', 'jpeg', 'webp'] as const).find(
                (value) => value === event.target.value,
              )
              if (format) blur?.onExportFormatChange(format)
            }}
            disabled={!blur}
          >
            <option value="png">PNG</option>
            <option value="jpeg">JPEG</option>
            <option value="webp">WebP</option>
          </select>
          <ChevronDown size={15} />
        </div>
        <div className="processing-status">
          <span
            className={`status-dot${blur?.status === 'complete' ? '' : ' status-dot-muted'}`}
          />
          <span>
            {blur?.status === 'loading'
              ? 'Applying face privacy effect...'
              : blur?.status === 'complete'
                ? detection?.count === 0
                  ? 'Complete; no faces were detected.'
                  : 'Processed image is ready.'
                : blur?.status === 'error'
                  ? 'Processing or export failed.'
                  : detection?.status === 'complete'
                    ? 'Ready to process the detected faces.'
                    : 'Complete face detection before processing.'}
          </span>
        </div>
        {blur?.error && <p className="detection-error" role="alert">{blur.error}</p>}
      </InspectorSection>

      <div className="inspector-note">
        <Info size={14} />
        <span>
          {blur
            ? 'Images are processed locally. The original file is never modified.'
            : 'Video processing is not available yet.'}
        </span>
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
  disabled = false,
}: {
  label: string
  value: number
  min: number
  max: number
  unit: string
  step?: number
  onChange: (value: number) => void
  disabled?: boolean
}) {
  return (
    <div className="slider-control">
      <div className="slider-label">
        <label>{label}</label>
        <span>{value}{unit}</span>
      </div>
      <input
        type="range"
        disabled={disabled}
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
