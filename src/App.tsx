import React, { useRef, useState } from 'react';
import L from 'leaflet';
import { Sidebar } from './components/Sidebar';
import { MapContainer } from './components/MapContainer';
import { useMapDrawing } from './hooks/useMapDrawing';
import { exportToGeoJSON, downloadFile } from './utils/geometryUtils';
import type { ShapeType } from './services';

const App: React.FC = () => {
  const drawnItemsRef = useRef<L.FeatureGroup>(new L.FeatureGroup());
  const [activeDrawMode, setActiveDrawMode] = useState<ShapeType | null>(null);

  const { features, counts, error, addFeature, deleteFeature, clearAll } =
    useMapDrawing(drawnItemsRef);

  const handleStartDrawing = (shapeType: ShapeType) => {
    setActiveDrawMode(shapeType);
  };

  const handleStopDrawing = () => {
    setActiveDrawMode(null);
  };

  const handleDrawCreated = (layer: L.Layer, shapeType: ShapeType) => {
    const success = addFeature(layer, shapeType);
    if (success) {
      handleStopDrawing();
    }
  };

  const handleExportGeoJSON = () => {
    const geoJsonString = exportToGeoJSON(features);
    downloadFile(geoJsonString, `map-features-${Date.now()}.geojson`, 'application/json');
  };

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        fontFamily: '"Space Mono", monospace',
        background: '#0a0a0a',
        overflow: 'hidden',
      }}
    >
      <Sidebar
        counts={counts}
        features={features}
        activeDrawMode={activeDrawMode}
        onStartDrawing={handleStartDrawing}
        onStopDrawing={handleStopDrawing}
        onDeleteFeature={deleteFeature}
        onClearAll={clearAll}
        onExportGeoJSON={handleExportGeoJSON}
      />

      <MapContainer
        drawnItemsRef={drawnItemsRef}
        onDrawCreated={handleDrawCreated}
        activeDrawMode={activeDrawMode}
        error={error}
        onStopDrawing={handleStopDrawing}
      />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap');
        
        @keyframes slideDown {
          from {
            transform: translate(-50%, -100%);
            opacity: 0;
          }
          to {
            transform: translate(-50%, 0);
            opacity: 1;
          }
        }

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          overflow: hidden;
        }

        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 6px;
        }

        ::-webkit-scrollbar-track {
          background: #1a1a1a;
        }

        ::-webkit-scrollbar-thumb {
          background: #3a3a3a;
          border-radius: 3px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: #4a4a4a;
        }

        /* Leaflet draw toolbar customization */
        .leaflet-draw-actions {
          background: rgba(0, 0, 0, 0.85) !important;
          border-radius: 8px !important;
        }

        .leaflet-draw-actions a {
          color: #fff !important;
          background: #2a2a2a !important;
          border-radius: 6px !important;
        }
      `}</style>
    </div>
  );
};

export default App;
