import { useState, useEffect } from 'react';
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
  Plus
} from 'lucide-react';

export default function App() {
  const isMobileInit = typeof window !== 'undefined' && window.innerWidth < 768;

  // Pre-seed some objects on load to showcase immediate fluid dynamics beauty
  const [nodes, setNodes] = useState([
    {
      id: 'emitter-1',
      type: 'emitter',
      x: 160,
      y: 260,
      angle: -20,
      speed: 95,
      radius: 0.011,
      emitterMode: 'sweep',
      emitterSweepSpeed: 1.4,
      emitterSweepRange: 30,
      chromatic: true,
      color: [0.85, 0.25, 1.0] // Electric violet-magenta
    },
    {
      id: 'emitter-2',
      type: 'emitter',
      x: 160,
      y: 460,
      angle: 20,
      speed: 95,
      emitterMode: 'sweep',
      emitterSweepSpeed: 1.65,
      emitterSweepRange: 30,
      chromatic: true,
      color: [0.0, 0.92, 1.0] // Electric cyan
    },
    {
      id: 'obstacle-1',
      type: 'obstacle',
      x: 420,
      y: 280,
      width: 340,
      height: 150,
      cardBorderRadius: 24,
      label: 'FLUX STUDIO',
      cardTitleText: 'FLUX',
      cardSubtext: 'WebGL2 Fluid Dynamics',
      elementClass: 'card',
      cardBgType: 'gradient',
      cardBgColor1: '#14082a',
      cardBgColor2: '#090314',
      cardBgAngle: 135,
      cardBgOpacity: 0.28,
      cardBlur: 24,
      cardBorderWidth: 1,
      cardBorderStyle: 'solid',
      cardBorderColor: '#ffffff',
      cardBorderOpacity: 0.16,
      cardTextColor: '#FFFFFF',
      cardFontSize: 22,
      cardTitleWeight: '800',
      cardTitleLetterSpacing: 6,
      cardSubColor: '#67e8f9',
      cardSubSize: 10,
      cardSubWeight: '500',
      cardSubLetterSpacing: 2,
      cardShadowColor: '#00E5FF',
      cardShadowOpacity: 0.18,
      cardShadowX: 0,
      cardShadowY: 16,
      cardShadowBlur: 40,
      cardShadowSpread: 0,
      collider: true,
      burner: false,
      dissolver: false,
      dissolveLevel: 0
    }
  ]);

  // Editor states
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [isPlayMode, setIsPlayMode] = useState(true);
  const [renderMode, setRenderMode] = useState(0); // 0: Dye, 1: Velocity, 2: Obstacles

  // Fluid math parameters
  const [viscosity, setViscosity] = useState(0.8);
  const [dissipation, setDissipation] = useState(0.992); // Dye dissipation (controls fade speed)
  const [timeStep, setTimeStep] = useState(0.016);
  const [smokeColor, setSmokeColor] = useState([0.0, 0.94, 1.0]); // Cyan cursor paint

  // Interactive UI layout states (Inspector starts closed for full-bleed canvas)
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isCompilerOpen, setIsCompilerOpen] = useState(false);
  const [activeTool, setActiveTool] = useState('select'); // select, pan, add-*

  // Canvas coordinates offsets (initially centered)
  const [zoom, setZoom] = useState(isMobileInit ? 0.45 : 1.0);
  const [panOffset, setPanOffset] = useState(isMobileInit ? { x: 10, y: 245 } : { x: 160, y: 80 });

  // Key hooks (Delete or Backspace to remove nodes, V/H for tool switching)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore hotkeys if typing in input fields
      const tag = document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedNodeId) {
          setNodes(prev => prev.filter(node => node.id !== selectedNodeId));
          setSelectedNodeId(null);
        }
      } else if (e.key.toLowerCase() === 'v') {
        setActiveTool('select');
      } else if (e.key.toLowerCase() === 'h') {
        setActiveTool('pan');
      } else if (e.key.toLowerCase() === 'e') {
        setActiveTool('add-emitter');
      } else if (e.key.toLowerCase() === 'o') {
        setActiveTool('add-vortex');
      } else if (e.key.toLowerCase() === 'w') {
        setActiveTool('add-tunnel');
      } else if (e.key.toLowerCase() === 's') {
        setActiveTool('add-obstacle');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId]);

  // Sync smokeColor to CSS custom properties for dynamic theming
  useEffect(() => {
    const r = Math.round(smokeColor[0] * 255);
    const g = Math.round(smokeColor[1] * 255);
    const b = Math.round(smokeColor[2] * 255);
    const root = document.documentElement;
    root.style.setProperty('--accent-r', r);
    root.style.setProperty('--accent-g', g);
    root.style.setProperty('--accent-b', b);
    root.style.setProperty('--accent-violet', `rgb(${r}, ${g}, ${b})`);
    // Text colors: brightened version for labels/titles, dimmed for muted
    const brighten = (v, amount) => Math.min(255, Math.round(v * amount));
    const dim = (v, amount) => Math.max(0, Math.round(v * amount));
    root.style.setProperty('--text-secondary', `rgb(${brighten(r, 1.15)}, ${brighten(g, 1.15)}, ${brighten(b, 1.15)})`);
    root.style.setProperty('--text-muted', `rgb(${dim(r, 0.55)}, ${dim(g, 0.55)}, ${dim(b, 0.55)})`);
  }, [smokeColor]);

  // Reset simulation trigger
  const handleResetSimulation = () => {
    // Clear WebGL buffers and reset node states
    window.dispatchEvent(new CustomEvent('flux-clear-dye'));
  };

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
      />

      {/* 2. Floating Top Header */}
      <header className="glass-panel flux-header">
        <div className="flux-brand">
          <Waves size={18} style={{ color: 'var(--accent-violet)', flexShrink: 0 }} />
          <span className="flux-brand-title">
            FLUX <span className="flux-brand-sub" style={{ color: 'var(--text-secondary)' }}>// SPATIAL FLUID DYNAMICS STUDIO</span>
          </span>
        </div>

        {/* System Operations toggles */}
        <div className="flux-header-actions">
          <button
            className={`btn-neon ${isPlayMode ? '' : 'secondary'}`}
            style={{ padding: '6px 12px', fontSize: '11px' }}
            onClick={() => setIsPlayMode(!isPlayMode)}
            title={isPlayMode ? 'Pause Physics' : 'Resume Physics'}
            aria-label={isPlayMode ? 'Pause Physics' : 'Resume Physics'}
          >
            {isPlayMode ? <Pause size={11} /> : <Play size={11} />}
            <span className="flux-btn-label">{isPlayMode ? 'Pause Physics' : 'Resume Physics'}</span>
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
            className={`btn-neon ${isCompilerOpen ? '' : 'secondary'}`}
            style={{ padding: '6px 12px', fontSize: '11px' }}
            onClick={() => setIsCompilerOpen(!isCompilerOpen)}
            title="Export Code"
            aria-label="Export Code"
          >
            <Code size={12} />
            <span className="flux-btn-label">Export Code</span>
          </button>

          <button
            className={`btn-neon ${isInspectorOpen ? '' : 'secondary'}`}
            style={{ padding: '6px 12px', fontSize: '11px' }}
            onClick={() => setIsInspectorOpen(!isInspectorOpen)}
            title="Inspector"
            aria-label="Inspector"
          >
            <Settings size={12} />
            <span className="flux-btn-label">Inspector</span>
          </button>
        </div>
      </header>

      {/* 3. Floating Left Toolbar */}
      <div className="glass-panel flux-toolbar">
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
          title="Grab & Pan Canvas (H)"
        >
          <Hand size={15} />
        </button>

        <div style={{ width: '20px', height: '1px', background: 'rgba(157,78,221,0.15)', margin: '4px 0' }} />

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

      {/* 4. Collapsible Right Inspector Sidebar */}
      <div
        className={`glass-panel flux-inspector ${isInspectorOpen ? 'open' : 'closed'}`}
        style={{
          bottom: isCompilerOpen ? '320px' : '20px'
        }}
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
        className={`glass-panel flux-compiler ${isCompilerOpen ? 'open' : 'closed'} ${isInspectorOpen ? 'with-inspector' : ''}`}
      >
        <Compiler
          nodes={nodes}
          viscosity={viscosity}
          dissipation={dissipation}
          timeStep={timeStep}
          smokeColor={smokeColor}
        />
      </div>
      {/* 6. Floating Zoom Bar in the Bottom Left */}
      <div
        className="glass-panel flux-zoombar"
        style={{
          bottom: isCompilerOpen ? '310px' : '20px'
        }}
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

        <div style={{ width: '1px', height: '14px', background: 'rgba(var(--accent-r), var(--accent-g), var(--accent-b), 0.15)' }} />

        <button
          className="btn-neon secondary"
          style={{ padding: '2px 8px', fontSize: '9px', borderRadius: '6px', height: '22px' }}
          onClick={() => {
            const mobile = window.innerWidth < 768;
            setZoom(mobile ? 0.45 : 1.0);
            setPanOffset(mobile ? { x: 10, y: 245 } : { x: 160, y: 80 });
          }}
          title="Reset View"
        >
          Reset
        </button>
      </div>

      {/* 7. Subtle Bottom-Right Attribution Pill */}
      <a
        href="https://apoorv-xs.vercel.app/sprint"
        target="_blank"
        rel="noopener noreferrer"
        className="glass-panel flux-attribution"
      >
        Built by Apoorv
      </a>
    </div>
  );
}
