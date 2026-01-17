import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet-draw';
import { type ShapeType, SHAPE_CONFIGS } from '../services';

 
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapContainerProps {
  drawnItemsRef: React.MutableRefObject<L.FeatureGroup>;
  onDrawCreated: (layer: L.Layer, shapeType: ShapeType) => void;
  activeDrawMode: ShapeType | null;
  error: string;
  onStopDrawing: () => void;
}

export const MapContainer: React.FC<MapContainerProps> = ({
  drawnItemsRef,
  onDrawCreated,
  activeDrawMode,
  error,
  onStopDrawing,
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const drawControlRef = useRef<any>(null);

  
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

   
    const map = L.map(mapContainerRef.current, {
      center: [20, 0],
      zoom: 2,
      zoomControl: true,
    });

     
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

     
    drawnItemsRef.current.addTo(map);

    mapRef.current = map;

     
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [drawnItemsRef]);

   
  useEffect(() => {
    if (!mapRef.current || !activeDrawMode) {
       
      if (drawControlRef.current && mapRef.current) {
        mapRef.current.removeControl(drawControlRef.current);
        drawControlRef.current = null;
      }
      return;
    }

    
    if (drawControlRef.current) {
      mapRef.current.removeControl(drawControlRef.current);
    }

     
    const drawOptions: any = {
      position: 'topright',
      draw: {
        polyline: false,
        polygon: false,
        rectangle: false,
        circle: false,
        marker: false,
        circlemarker: false,
      },
      edit: false,
    };

     
    const shapeConfig = {
      shapeOptions: {
        color: SHAPE_CONFIGS[activeDrawMode].color,
        fillOpacity: 0.3,
      },
    };

    if (activeDrawMode === 'circle') {
      drawOptions.draw.circle = shapeConfig;
    } else if (activeDrawMode === 'rectangle') {
      drawOptions.draw.rectangle = shapeConfig;
    } else if (activeDrawMode === 'polygon') {
      drawOptions.draw.polygon = shapeConfig;
    } else if (activeDrawMode === 'linestring') {
      drawOptions.draw.polyline = {
        shapeOptions: {
          color: SHAPE_CONFIGS[activeDrawMode].color,
        },
      };
    }

    const drawControl = new (L.Control as any).Draw(drawOptions);
    mapRef.current.addControl(drawControl);
    drawControlRef.current = drawControl;

    // Trigger the drawing mode programmatically
    const map = mapRef.current;
    setTimeout(() => {
      if (activeDrawMode === 'circle') {
        new (L.Draw as any).Circle(map, drawControl.options.draw.circle).enable();
      } else if (activeDrawMode === 'rectangle') {
        new (L.Draw as any).Rectangle(map, drawControl.options.draw.rectangle).enable();
      } else if (activeDrawMode === 'polygon') {
        new (L.Draw as any).Polygon(map, drawControl.options.draw.polygon).enable();
      } else if (activeDrawMode === 'linestring') {
        new (L.Draw as any).Polyline(map, drawControl.options.draw.polyline).enable();
      }
    }, 100);
  }, [activeDrawMode]);

  // Handle draw created event
  useEffect(() => {
    if (!mapRef.current) return;

    const handleDrawCreated = (e: any) => {
      const layer = e.layer;
      const type = e.layerType;

      
      let shapeType: ShapeType;
      if (type === 'circle') shapeType = 'circle';
      else if (type === 'rectangle') shapeType = 'rectangle';
      else if (type === 'polygon') shapeType = 'polygon';
      else if (type === 'polyline') shapeType = 'linestring';
      else return;

      onDrawCreated(layer, shapeType);
    };

    mapRef.current.on(L.Draw.Event.CREATED as any, handleDrawCreated);

    return () => {
      if (mapRef.current) {
        mapRef.current.off(L.Draw.Event.CREATED as any, handleDrawCreated);
      }
    };
  }, [onDrawCreated]);

  return (
    <div style={{ flex: 1, position: 'relative' }}>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

      
      {error && (
        <div
          style={{
            position: 'absolute',
            top: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '16px 24px',
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            color: '#fff',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 600,
            boxShadow: '0 8px 32px rgba(239, 68, 68, 0.4)',
            zIndex: 1000,
            animation: 'slideDown 0.3s ease',
            maxWidth: '500px',
            textAlign: 'center',
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {/* Active Draw Mode Indicator */}
      {activeDrawMode && (
        <div
          style={{
            position: 'absolute',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '12px 20px',
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(10px)',
            border: `2px solid ${SHAPE_CONFIGS[activeDrawMode].color}`,
            borderRadius: '30px',
            color: '#fff',
            fontSize: '13px',
            fontWeight: 600,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span>{SHAPE_CONFIGS[activeDrawMode].icon}</span>
          <span>Drawing {activeDrawMode}...</span>
          <button
            onClick={onStopDrawing}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '16px',
              padding: '0 0 0 8px',
              fontFamily: 'inherit',
            }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
