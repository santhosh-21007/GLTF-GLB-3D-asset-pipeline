import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RotateCw, RefreshCw, Eye, Grid, Sun, Maximize2, AlertTriangle, Loader2 } from 'lucide-react';

export default function ModelViewer({
  modelUrl,
  assetName = '3D Model',
  height = '480px',
  stats = null,
  showControls = true,
}) {
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [lightPreset, setLightPreset] = useState('studio');

  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const currentModelRef = useRef(null);
  const gridHelperRef = useRef(null);
  const animFrameIdRef = useRef(null);
  const initialCamPosRef = useRef(new THREE.Vector3(0, 2, 5));
  const initialTargetRef = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    if (!containerRef.current || !modelUrl) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    const width = containerRef.current.clientWidth || 600;
    const heightPx = parseInt(height, 10) || 480;

    // 1. Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x363636);
    sceneRef.current = scene;

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / heightPx, 0.05, 1000);
    camera.position.set(0, 2, 5);
    cameraRef.current = camera;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, heightPx);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);

    // 4. OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = true;
    controls.maxDistance = 500;
    controls.minDistance = 0.1;
    controlsRef.current = controls;

    // 5. Grid Helper
    const grid = new THREE.GridHelper(20, 20, 0x38bdf8, 0x525252);
    grid.position.y = -0.01;
    scene.add(grid);
    gridHelperRef.current = grid;

    // 6. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight1.position.set(5, 10, 7.5);
    dirLight1.castShadow = true;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 1.0);
    dirLight2.position.set(-5, 5, -5);
    scene.add(dirLight2);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x363636, 0.8);
    scene.add(hemiLight);

    // 7. Load GLTF / GLB model with Draco decoder
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      modelUrl,
      (gltf) => {
        if (!isMounted) return;
        setLoading(false);

        const model = gltf.scene || gltf.scenes[0];
        currentModelRef.current = model;

        // Auto-center and scale model appropriately
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // Center model origin
        model.position.x += model.position.x - center.x;
        model.position.y += model.position.y - center.y;
        model.position.z += model.position.z - center.z;

        // Reposition grid directly beneath model
        const updatedBox = new THREE.Box3().setFromObject(model);
        grid.position.y = updatedBox.min.y;

        // Adjust camera distance to fit model size nicely
        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = camera.fov * (Math.PI / 180);
        let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 1.8;
        cameraZ = Math.max(cameraZ, 2.0);

        camera.position.set(maxDim * 0.8, maxDim * 0.6, cameraZ);
        camera.lookAt(0, 0, 0);

        controls.target.set(0, 0, 0);
        controls.update();

        initialCamPosRef.current.copy(camera.position);
        initialTargetRef.current.set(0, 0, 0);

        scene.add(model);
      },
      (xhr) => {
        // Progress
      },
      (err) => {
        if (!isMounted) return;
        setLoading(false);
        setError(`Failed to render 3D model: ${err.message || 'Could not parse glTF/GLB structure'}`);
      }
    );

    // 8. Animation Loop
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      if (controlsRef.current) {
        controlsRef.current.autoRotate = autoRotate;
        controlsRef.current.autoRotateSpeed = 2.0;
        controlsRef.current.update();
      }
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    // 9. Resize handler
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      cameraRef.current.aspect = newWidth / heightPx;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newWidth, heightPx);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      isMounted = false;
      window.removeEventListener('resize', handleResize);
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      dracoLoader.dispose();
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, [modelUrl, height]);

  // Wireframe toggle effect
  useEffect(() => {
    if (!currentModelRef.current) return;
    currentModelRef.current.traverse((child) => {
      if (child.isMesh && child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => {
            m.wireframe = wireframe;
          });
        } else {
          child.material.wireframe = wireframe;
        }
      }
    });
  }, [wireframe]);

  // Auto rotate toggle effect
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Grid toggle effect
  useEffect(() => {
    if (gridHelperRef.current) {
      gridHelperRef.current.visible = showGrid;
    }
  }, [showGrid]);

  const resetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(initialCamPosRef.current);
      controlsRef.current.target.copy(initialTargetRef.current);
      controlsRef.current.update();
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        backgroundColor: '#16103C',
        border: '1px solid rgba(255, 255, 255, 0.18)',
        boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.25)',
      }}
    >
      {/* 3D WebGL Canvas Container */}
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {/* Loading Overlay */}
      {loading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#16103C',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            color: '#ffffff',
            zIndex: 10,
          }}
        >
          <Loader2 size={32} className="spin" color="#ffffff" style={{ animation: 'spin 1s linear infinite' }} />
          <span style={{ fontSize: '14px', fontWeight: 600 }}>Loading 3D Geometry...</span>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#16103C',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            textAlign: 'center',
            gap: '12px',
            color: '#fb7185',
            zIndex: 10,
          }}
        >
          <AlertTriangle size={36} />
          <div style={{ fontWeight: 700, fontSize: '16px', color: '#ffffff' }}>Render Notice</div>
          <div style={{ fontSize: '13px', maxWidth: '400px', color: '#ffffff', opacity: 0.9 }}>{error}</div>
        </div>
      )}

      {/* Controls Toolbar */}
      {showControls && !loading && !error && (
        <div
          style={{
            position: 'absolute',
            bottom: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#16103C',
            backdropFilter: 'blur(10px)',
            padding: '6px 12px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35)',
            zIndex: 5,
          }}
        >
          <button
            title="Reset Camera"
            onClick={resetCamera}
            className="btn btn-secondary"
            style={{ padding: '6px 10px', borderRadius: '50px', fontSize: '12px', color: '#ffffff' }}
          >
            <RefreshCw size={14} color="#ffffff" /> Reset
          </button>

          <button
            title="Toggle Wireframe"
            onClick={() => setWireframe(!wireframe)}
            className="btn btn-secondary"
            style={{
              padding: '6px 10px',
              borderRadius: '50px',
              fontSize: '12px',
              color: wireframe ? '#38bdf8' : '#ffffff',
              borderColor: wireframe ? '#38bdf8' : 'rgba(255, 255, 255, 0.18)',
            }}
          >
            <Eye size={14} /> Wireframe
          </button>

          <button
            title="Auto Rotate"
            onClick={() => setAutoRotate(!autoRotate)}
            className="btn btn-secondary"
            style={{
              padding: '6px 10px',
              borderRadius: '50px',
              fontSize: '12px',
              color: autoRotate ? '#a855f7' : '#ffffff',
              borderColor: autoRotate ? '#a855f7' : 'rgba(255, 255, 255, 0.18)',
            }}
          >
            <RotateCw size={14} /> Turntable
          </button>

          <button
            title="Toggle Grid"
            onClick={() => setShowGrid(!showGrid)}
            className="btn btn-secondary"
            style={{
              padding: '6px 10px',
              borderRadius: '50px',
              fontSize: '12px',
              color: showGrid ? '#10b981' : '#ffffff',
              borderColor: showGrid ? '#10b981' : 'rgba(255, 255, 255, 0.18)',
            }}
          >
            <Grid size={14} /> Grid
          </button>
        </div>
      )}

      {/* Model Name & Stats Overlay */}
      {stats && (
        <div
          style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            backgroundColor: '#16103C',
            backdropFilter: 'blur(10px)',
            padding: '8px 14px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            fontSize: '12px',
            lineHeight: '1.6',
            color: '#ffffff',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
            zIndex: 5,
          }}
        >
          <div style={{ fontWeight: 700, color: '#ffffff', marginBottom: '2px' }}>{assetName}</div>
          <div>
            Vertices: <strong style={{ color: '#ffffff' }}>{stats.vertex_count?.toLocaleString() || 0}</strong> &bull; Triangles:{' '}
            <strong style={{ color: '#ffffff' }}>{stats.triangle_count?.toLocaleString() || 0}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
