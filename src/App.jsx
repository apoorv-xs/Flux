import { useState, useEffect, useCallback } from 'react';
import Canvas from './components/Canvas';
import Inspector from './components/Inspector';
import Compiler from './components/Compiler';
import {
  Waves,
  Play,
  Pause,
  RotateCcw,
  Settings,
  Code,
  MousePointer,
  Radio,
  Wind,
  Orbit,
  Square,
  Hand,
  Minus,
  Plus,
  Eye,
  EyeOff
} from 'lucide-react';

const PRESETS = [
  { id: 'silk', label: 'Silk', viscosity: 0.3, dissipation: 0.995, c1: [0.88, 0.11, 0.52], c2: [0.02, 0.71, 0.83], smoke: [0.02, 0.71, 0.83] },
  { id: 'magma', label: 'Magma', viscosity: 0.45, dissipation: 0.994, c1: [0.95, 0.16, 0.24], c2: [0.98, 0.62, 0.12], smoke: [0.98, 0.55, 0.15] },
  { id: 'abyss', label: 'Abyss', viscosity: 0.22, dissipation: 0.997, c1: [0.18, 0.42, 0.96], c2: [0.04, 0.78, 0.72], smoke: [0.18, 0.68, 0.96] },
  { id: 'plasma', label: 'Plasma', viscosity: 0.18, dissipation: 0.994, c1: [0.68, 0.18, 0.98], c2: [0.0, 0.94, 1.0], smoke: [0.72, 0.25, 1.0] },
  { id: 'mono', label: 'Mono', viscosity: 0.35, dissipation: 0.993, c1: [0.75, 0.78, 0.84], c2: [0.42, 0.46, 0.52], smoke: [0.92, 0.94, 0.96] }
];

function buildDefaultScene() {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const isMobile = vw < 768;

  if (isMobile) {
    return {
      zoom: 1.0,
      panOffset: { x: 0, y: 0 },
      nodes: [
        {
          id: 'emitter-1',
          type: 'emitter',
          x: Math.round(vw * 0.17),
          y: Math.round(vh * 0.28),
          angle: 42,
          speed: 80,
          radius: 0.014,
          emitterMode: 'sweep',
          emitterSweepSpeed: 1.2,
          emitterSweepRange: 20,
          chromatic: false,
          color: [0.88, 0.11, 0.52]
        },
        {
          id: 'emitter-2',
          type: 'emitter',
          x: Math.round(vw * 0.83),
          y: Math.round(vh * 0.71),
          angle: -138,
          speed: 80,
          radius: 0.014,
          emitterMode: 'sweep',
          emitterSweepSpeed: 1.3,
          emitterSweepRange: 20,
          chromatic: false,
          color: [0.02, 0.71, 0.83]
        },
        {
          id: 'vortex-1',
          type: 'vortex',
          x: Math.round(vw / 2),
          y: Math.round(vh / 2),
          radius: 95,
          strength: 32
        }
      ]
    };
  }

  const cardW = 320;
  const cardH = 140;
  const cx = Math.round(vw / 2);
  const cy = Math.round(vh / 2);
  const offsetX = Math.round(Math.min(vw * 0.22, 400));

  return {
    zoom: 1.0,
    panOffset: { x: 0, y: 0 },
    nodes: [
      {
        id: 'emitter-1',
        type: 'emitter',
        x: Math.max(90, cx - offsetX),
        y: Math.round(cy - Math.min(vh * 0.14, 150)),
        angle: 12,
        speed: 92,
        radius: 0.011,
        emitterMode: 'sweep',
        emitterSweepSpeed: 1.15,
        emitterSweepRange: 22,
        chromatic: false,
        color: [0.88, 0.11, 0.52]
      },
      {
        id: 'emitter-2',
        type: 'emitter',
        x: Math.max(90, cx - offsetX),
        y: Math.round(cy + Math.min(vh * 0.14, 150)),
        angle: -12,
        speed: 92,
        radius: 0.011,
        emitterMode: 'sweep',
        emitterSweepSpeed: 1.35,
        emitterSweepRange: 22,
        chromatic: false,
        color: [0.02, 0.71, 0.83]
      },
      {
        id: 'obstacle-1',
        type: 'obstacle',
        x: Math.round(cx - cardW / 2),
        y: Math.round(cy - cardH / 2),
        width: cardW,
        height: cardH,
        cardBorderRadius: 20,
        label: 'FLUX',
        cardTitleText: 'FLUX',
        cardSubtext: 'Drag fluid or move this card',
        elementClass: 'card',
        cardBgType: 'solid',
        cardBgColor1: '#0c0c0f',
        cardBgColor2: '#0c0c0f',
        cardBgAngle: 135,
        cardBgOpacity: 0.52,
        cardBlur: 18,
        cardBorderWidth: 1,
        cardBorderStyle: 'solid',
        cardBorderColor: '#FFFFFF',
        cardBorderOpacity: 0.14,
        cardTextColor: '#F4F4F5',
        cardFontSize: 22,
        cardTitleWeight: '700',
        cardTitleLetterSpacing: 3,
        cardSubColor: '#A1A1AA',
        cardSubSize: 11,
        cardSubWeight: '400',
        cardSubLetterSpacing: 0.4,
        cardShadowColor: '#000000',
        cardShadowOpacity: 0.45,
        cardShadowX: 0,
        cardShadowY: 12,
        cardShadowBlur: 32,
        cardShadowSpread: 0,
        collider: true,
        burner: false,
        dissolver: false,
        dissolveLevel: 0
      },
      {
        id: 'vortex-1',
        type: 'vortex',
        x: Math.min(vw - 120, Math.round(cx + Math.min(vw * 0.2, 320))),
        y: cy,
        radius: 130,
        strength: 38
      }
    ]
  };
}

export default function App() {
  const [initialScene] = useState(() => buildDefaultScene());
  const [nodes, setNodes] = useState(initialScene.nodes);

  // Editor states
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [isPlayMode, setIsPlayMode] = useState(true);
  const [renderMode, setRenderMode] = useState(0); // 0: Dye, 1: Velocity, 2: Obstacles
  const [activePreset, setActivePreset] = useState('silk');
  const [hasInteracted, setHasInteracted] = useState(false);

  // Fluid math parameters
  const [viscosity, setViscosity] = useState(0.3);
  const [dissipation, setDissipation] = useState(0.995);
  const [timeStep, setTimeStep] = useState(0.016);
  const [smokeColor, setSmokeColor] = useState([0.02, 0.71, 0.83]);

  // Interactive UI layout states
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isCompilerOpen, setIsCompilerOpen] = useState(false);
  const [isCleanMode, setIsCleanMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('clean') === '1';
  });
  const [activeTool, setActiveTool] = useState('select');

  // Canvas coordinates offsets
  const [zoom, setZoom] = useState(initialScene.zoom);
  const [panOffset, setPanOffset] = useState(initialScene.panOffset);

  const applyPreset = useCallback((preset) => {
    setActivePreset(preset.id);
    setViscosity(preset.viscosity);
    setDissipation(preset.dissipation);
    setSmokeColor(preset.smoke);
    setNodes(prev => prev.map((n) => {
      if (n.id === 'emitter-1') return { ...n, color: preset.c1, chromatic: false };
      if (n.id === 'emitter-2') return { ...n, color: preset.c2, chromatic: false };
      return n;
    }));
  }, []);

  // Reset simulation trigger (also restores eroded obstacles)
  const handleResetSimulation = useCallback(() => {
    setNodes(prev => prev.map(n => n.type === 'obstacle' ? { ...n, dissolveLevel: 0 } : n));
    window.dispatchEvent(new CustomEvent('flux-clear-dye'));
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
        return;
      }
      const key = e.key.toLowerCase();
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedNodeId) {
          setNodes(prev => prev.filter(node => node.id !== selectedNodeId));
          setSelectedNodeId(null);
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('flux-burst'));
      } else if (key === 'v') {
        setActiveTool('select');
      } else if (key === 'g') {
        setActiveTool('pan');
      } else if (key === 'e') {
        setActiveTool('add-emitter');
      } else if (key === 'o') {
        setActiveTool('add-vortex');
      } else if (key === 'w') {
        setActiveTool('add-tunnel');
      } else if (key === 's') {
        setActiveTool('add-obstacle');
      } else if (key === 'h' || key === 'u') {
        setIsCleanMode(prev => !prev);
      } else if (['1', '2', '3', '4', '5'].includes(key)) {
        const preset = PRESETS[parseInt(key, 10) - 1];
        if (preset) applyPreset(preset);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, applyPreset]);

  const toggleCompiler = useCallback(() => {
    setIsCompilerOpen(prev => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && (window.innerHeight < 780 || window.innerWidth < 1024)) {
        setIsInspectorOpen(false);
      }
      return next;
    });
  }, []);

  const toggleInspector = useCallback(() => {
    setIsInspectorOpen(prev => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && (window.innerHeight < 780 || window.innerWidth < 1024)) {
        setIsCompilerOpen(false);
      }
      return next;
    });
  }, []);

  const zenClass = isCleanMode ? 'flux-zen-hidden' : 'flux-zen-visible';
  const compilerHiddenClass = isCompilerOpen ? 'flux-compiler-hidden' : '';
  const mobileInspHiddenClass = isInspectorOpen ? 'flux-mobile-insp-hidden' : '';

  return (
    <div
      style={{
        position: 'relative',
        height: '100vh',
        width: '100vw',
        backgroundColor: 'var(--bg-color)',
        overflow: 'hidden',
        fontFamily: 'var(--font-sans)',
        color: 'var(--text-primary)'
      }}
    >
      {/* 1. Full Screen Interactive WebGL / SVG / DOM Canvas */}
      <Canvas
        nodes={nodes}
        setNodes={setNodes}
        selectedNodeId={selectedNodeId}
        setSelectedNodeId={setSelectedNodeId}
        isPlayMode={isPlayMode}
        renderMode={renderMode}
        viscosity={viscosity}
        dissipation={dissipation}
        timeStep={timeStep}
        smokeColor={smokeColor}
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        zoom={zoom}
        setZoom={setZoom}
        panOffset={panOffset}
        setPanOffset={setPanOffset}
        isCleanMode={isCleanMode}
        onFirstInteract={() => setHasInteracted(true)}
      />

      {/* 2. Minimal Top Brand & Action Bar */}
      <header className={`glass-panel flux-header flux-zen-fade ${zenClass}`}>
        <div className="flux-brand">
          <Waves size={16} style={{ color: '#f4f4f5', flexShrink: 0 }} />
          <span className="flux-brand-title">FLUX</span>
          <span className="flux-brand-tag">WebGL2</span>
        </div>

        <div className="flux-header-actions">
          <button
            className={`btn-neon ${isPlayMode ? 'active' : 'secondary'}`}
            style={{ padding: '6px 12px', fontSize: '11px' }}
            onClick={() => setIsPlayMode(!isPlayMode)}
            title={isPlayMode ? 'Pause Physics' : 'Resume Physics'}
            aria-label={isPlayMode ? 'Pause Physics' : 'Resume Physics'}
          >
            {isPlayMode ? <Pause size={11} /> : <Play size={11} />}
            <span className="flux-btn-label">{isPlayMode ? 'Pause' : 'Play'}</span>
          </button>

          <button
            className="btn-neon secondary"
            style={{ padding: '6px 12px', fontSize: '11px' }}
            onClick={handleResetSimulation}
            title="Reset Fluid"
            aria-label="Reset Fluid"
          >
            <RotateCcw size={11} />
            <span className="flux-btn-label">Reset Fluid</span>
          </button>

          <div className="flux-header-divider" />

          <button
            className={`btn-neon ${isCompilerOpen ? 'active' : 'secondary'}`}
            style={{ padding: '6px 12px', fontSize: '11px' }}
            onClick={toggleCompiler}
            title="Export Code"
            aria-label="Export Code"
          >
            <Code size={12} />
            <span className="flux-btn-label">Export Code</span>
          </button>

          <button
            className={`btn-neon ${isInspectorOpen ? 'active' : 'secondary'}`}
            style={{ padding: '6px 12px', fontSize: '11px' }}
            onClick={toggleInspector}
            title="Inspector"
            aria-label="Inspector"
          >
            <Settings size={12} />
            <span className="flux-btn-label">Inspector</span>
          </button>

          <button
            className="btn-neon secondary"
            style={{ padding: '6px 9px', fontSize: '11px' }}
            onClick={() => setIsCleanMode(true)}
            title="Zen / Capture Mode (H)"
            aria-label="Enter Zen Capture Mode"
          >
            <EyeOff size={12} />
          </button>
        </div>
      </header>

      {/* Subtle restore pill when Zen Mode is active */}
      {isCleanMode && (
        <button
          className="flux-zen-restore"
          onClick={() => setIsCleanMode(false)}
          title="Exit Zen Mode (H)"
          aria-label="Exit Zen Mode"
        >
          <Eye size={13} />
        </button>
      )}

      {/* Floating Hero Scrim Headline (auto-fades on first canvas drag or when compiler open) */}
      <div className={`flux-hero-scrim ${hasInteracted || isCleanMode ? 'faded' : ''} ${compilerHiddenClass} ${mobileInspHiddenClass}`}>
        <div className="flux-hero-title">Real-time WebGL2 fluid.</div>
        <div className="flux-hero-sub">Drag anywhere, press Space for burst, H for clean view.</div>
      </div>

      {/* 3. Floating Left Toolbar */}
      <div className={`glass-panel flux-toolbar flux-zen-fade ${zenClass} ${mobileInspHiddenClass}`}>
        <button
          className={`btn-neon secondary ${activeTool === 'select' ? 'active' : ''}`}
          style={{ width: '38px', height: '38px', borderRadius: '8px', padding: 0, justifyContent: 'center' }}
          onClick={() => { setActiveTool('select'); setSelectedNodeId(null); }}
          title="Select & Move Tool (V)"
        >
          <MousePointer size={15} />
        </button>

        <button
          className={`btn-neon secondary ${activeTool === 'pan' ? 'active' : ''}`}
          style={{ width: '38px', height: '38px', borderRadius: '8px', padding: 0, justifyContent: 'center' }}
          onClick={() => { setActiveTool('pan'); setSelectedNodeId(null); }}
          title="Grab & Pan Canvas (G)"
        >
          <Hand size={15} />
        </button>

        <div style={{ width: '20px', height: '1px', background: 'rgba(255,255,255,0.1)', margin: '4px 0' }} />

        <button
          className={`btn-neon secondary ${activeTool === 'add-emitter' ? 'active' : ''}`}
          style={{ width: '38px', height: '38px', borderRadius: '8px', padding: 0, justifyContent: 'center' }}
          onClick={() => setActiveTool('add-emitter')}
          title="Place Fluid Emitter (E)"
        >
          <Radio size={15} />
        </button>

        <button
          className={`btn-neon secondary ${activeTool === 'add-vortex' ? 'active' : ''}`}
          style={{ width: '38px', height: '38px', borderRadius: '8px', padding: 0, justifyContent: 'center' }}
          onClick={() => setActiveTool('add-vortex')}
          title="Place Gravity Vortex (O)"
        >
          <Orbit size={15} />
        </button>

        <button
          className={`btn-neon secondary ${activeTool === 'add-tunnel' ? 'active' : ''}`}
          style={{ width: '38px', height: '38px', borderRadius: '8px', padding: 0, justifyContent: 'center' }}
          onClick={() => setActiveTool('add-tunnel')}
          title="Place Wind Tunnel (W)"
        >
          <Wind size={15} />
        </button>

        <button
          className={`btn-neon secondary ${activeTool === 'add-obstacle' ? 'active' : ''}`}
          style={{ width: '38px', height: '38px', borderRadius: '8px', padding: 0, justifyContent: 'center' }}
          onClick={() => setActiveTool('add-obstacle')}
          title="Place UI Obstacle Card (S)"
        >
          <Square size={15} />
        </button>
      </div>

      {/* 4. Collapsible Right Inspector Sidebar (270px, flex-column scroll) */}
      <div
        className={`glass-panel flux-inspector flux-zen-fade ${zenClass} ${isInspectorOpen ? 'open' : 'closed'} ${isCompilerOpen ? 'with-compiler' : ''}`}
      >
        <Inspector
          nodes={nodes}
          setNodes={setNodes}
          selectedNodeId={selectedNodeId}
          setSelectedNodeId={setSelectedNodeId}
          isPlayMode={isPlayMode}
          setIsPlayMode={setIsPlayMode}
          renderMode={renderMode}
          setRenderMode={setRenderMode}
          viscosity={viscosity}
          setViscosity={setViscosity}
          dissipation={dissipation}
          setDissipation={setDissipation}
          timeStep={timeStep}
          setTimeStep={setTimeStep}
          smokeColor={smokeColor}
          setSmokeColor={setSmokeColor}
          onResetSimulation={handleResetSimulation}
        />
      </div>

      {/* 5. Collapsible Bottom Compiler Drawer */}
      <div
        className={`glass-panel flux-compiler flux-zen-fade ${zenClass} ${isCompilerOpen ? 'open' : 'closed'} ${isInspectorOpen ? 'with-inspector' : ''}`}
      >
        <Compiler
          nodes={nodes}
          viscosity={viscosity}
          dissipation={dissipation}
          timeStep={timeStep}
          smokeColor={smokeColor}
        />
      </div>

      {/* 6. Bottom-Center Smoked-Glass Preset Pill Dock */}
      <nav className={`flux-preset-dock flux-zen-fade ${zenClass} ${compilerHiddenClass} ${mobileInspHiddenClass}`} aria-label="Fluid Presets">
        {PRESETS.map((preset, idx) => (
          <button
            key={preset.id}
            className={`flux-preset-pill ${activePreset === preset.id ? 'active' : ''}`}
            onClick={() => applyPreset(preset)}
            title={`${preset.label} preset (${idx + 1})`}
          >
            {preset.label}
          </button>
        ))}
      </nav>

      {/* 7. Floating Zoom Bar in the Bottom Left */}
      <div
        className={`glass-panel flux-zoombar flux-zen-fade ${zenClass} ${compilerHiddenClass}`}
        style={{ bottom: isCompilerOpen ? '310px' : '20px' }}
      >
        <button
          className="btn-neon secondary"
          style={{ padding: '4px', width: '22px', height: '22px', justifyContent: 'center', borderRadius: '6px' }}
          onClick={() => setZoom(prev => Math.max(0.15, prev - 0.15))}
          title="Zoom Out"
        >
          <Minus size={11} />
        </button>

        <input
          type="range"
          min="0.15"
          max="4.0"
          step="0.05"
          value={zoom}
          onChange={(e) => setZoom(parseFloat(e.target.value))}
          style={{ width: '80px', margin: 0, height: '4px' }}
        />

        <button
          className="btn-neon secondary"
          style={{ padding: '4px', width: '22px', height: '22px', justifyContent: 'center', borderRadius: '6px' }}
          onClick={() => setZoom(prev => Math.min(4.0, prev + 0.15))}
          title="Zoom In"
        >
          <Plus size={11} />
        </button>

        <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', minWidth: '36px', textAlign: 'right', color: 'var(--text-secondary)' }}>
          {Math.round(zoom * 100)}%
        </span>

        <div style={{ width: '1px', height: '14px', background: 'rgba(255,255,255,0.12)' }} />

        <button
          className="btn-neon secondary"
          style={{ padding: '2px 8px', fontSize: '9px', borderRadius: '6px', height: '22px' }}
          onClick={() => {
            const view = buildDefaultScene();
            setZoom(view.zoom);
            setPanOffset(view.panOffset);
          }}
          title="Reset View"
        >
          Reset
        </button>
      </div>

      {/* 8. Subtle Bottom-Right Attribution Pill */}
      <a
        href="https://apoorv-xs.vercel.app/sprint"
        target="_blank"
        rel="noopener noreferrer"
        className={`glass-panel flux-attribution flux-zen-fade ${zenClass} ${compilerHiddenClass} ${mobileInspHiddenClass}`}
      >
        Built by Apoorv
      </a>
    </div>
  );
}
