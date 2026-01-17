import React from 'react';
import { type ShapeType, SHAPE_CONFIGS,type ShapeCounts,type DrawnFeature } from '../services';

interface SidebarProps {
  counts: ShapeCounts;
  features: DrawnFeature[];
  activeDrawMode: ShapeType | null;
  onStartDrawing: (shapeType: ShapeType) => void;
  onStopDrawing: () => void;
  onDeleteFeature: (featureId: string) => void;
  onClearAll: () => void;
  onExportGeoJSON: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  counts,
  features,
  activeDrawMode,
  onStartDrawing,
  onStopDrawing,
  onDeleteFeature,
  onClearAll,
  onExportGeoJSON,
}) => {
  return (
    <div
      style={{
        width: '320px',
        background: 'linear-gradient(180deg, #1a1a1a 0%, #0f0f0f 100%)',
        borderRight: '1px solid #2a2a2a',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '4px 0 20px rgba(0,0,0,0.5)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '28px 24px',
          borderBottom: '1px solid #2a2a2a',
          background: '#141414',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: '24px',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.5px',
          }}
        >
         GeoLocator  
        </h1>
        <p
          style={{
            margin: '8px 0 0 0',
            fontSize: '13px',
            color: '#888',
            letterSpacing: '0.3px',
          }}
        >
          Draw and export GeoJSON features
        </p>
      </div>

      {/* Drawing Tools */}
      <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
        <h3
          style={{
            margin: '0 0 16px 0',
            fontSize: '12px',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            color: '#666',
            fontWeight: 600,
          }}
        >
          Drawing Tools
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {(Object.keys(SHAPE_CONFIGS) as ShapeType[]).map((shapeType) => {
            const config = SHAPE_CONFIGS[shapeType];
            const isActive = activeDrawMode === shapeType;
            const isDisabled = counts[shapeType] >= config.max;

            return (
              <button
                key={shapeType}
                onClick={() => (isActive ? onStopDrawing() : onStartDrawing(shapeType))}
                disabled={isDisabled && !isActive}
                style={{
                  padding: '14px 18px',
                  background: isActive
                    ? `linear-gradient(135deg, ${config.color}22 0%, ${config.color}11 100%)`
                    : '#1a1a1a',
                  border: isActive ? `2px solid ${config.color}` : '2px solid #2a2a2a',
                  borderRadius: '10px',
                  color: isDisabled ? '#444' : '#fff',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'all 0.2s ease',
                  fontFamily: 'inherit',
                  textTransform: 'capitalize',
                  opacity: isDisabled ? 0.5 : 1,
                }}
                onMouseEnter={(e) => {
                  if (!isDisabled) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = `0 8px 24px ${config.color}33`;
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '20px' }}>{config.icon}</span>
                  <span>{shapeType}</span>
                </span>
                <span
                  style={{
                    fontSize: '12px',
                    padding: '4px 10px',
                    background: isActive ? config.color : '#2a2a2a',
                    borderRadius: '6px',
                    fontWeight: 700,
                  }}
                >
                  {counts[shapeType]}/{config.max}
                </span>
              </button>
            );
          })}
        </div>

        {/* Features List */}
        {features.length > 0 && (
          <div style={{ marginTop: '32px' }}>
            <h3
              style={{
                margin: '0 0 16px 0',
                fontSize: '12px',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                color: '#666',
                fontWeight: 600,
              }}
            >
              Features ({features.length})
            </h3>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                maxHeight: '300px',
                overflowY: 'auto',
              }}
            >
              {features.map((feature) => (
                <div
                  key={feature.id}
                  style={{
                    padding: '12px 14px',
                    background: '#1a1a1a',
                    border: '1px solid #2a2a2a',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    color: '#ccc',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span>{SHAPE_CONFIGS[feature.type].icon}</span>
                    <span style={{ textTransform: 'capitalize' }}>{feature.type}</span>
                  </span>
                  <button
                    onClick={() => onDeleteFeature(feature.id)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: '16px',
                      padding: '4px',
                      fontFamily: 'inherit',
                    }}
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div
        style={{
          padding: '20px 24px',
          borderTop: '1px solid #2a2a2a',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          background: '#141414',
        }}
      >
        <button
          onClick={onExportGeoJSON}
          disabled={features.length === 0}
          style={{
            padding: '14px',
            background:
              features.length > 0
                ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                : '#2a2a2a',
            border: 'none',
            borderRadius: '10px',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 700,
            cursor: features.length > 0 ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s ease',
            fontFamily: 'inherit',
            textTransform: 'uppercase',
            letterSpacing: '1px',
          }}
          onMouseEnter={(e) => {
            if (features.length > 0) {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(16, 185, 129, 0.4)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          📥 Export GeoJSON
        </button>

        <button
          onClick={onClearAll}
          disabled={features.length === 0}
          style={{
            padding: '12px',
            background: 'transparent',
            border: '2px solid #2a2a2a',
            borderRadius: '10px',
            color: features.length > 0 ? '#ef4444' : '#444',
            fontSize: '13px',
            fontWeight: 600,
            cursor: features.length > 0 ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s ease',
            fontFamily: 'inherit',
          }}
          onMouseEnter={(e) => {
            if (features.length > 0) {
              e.currentTarget.style.borderColor = '#ef4444';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#2a2a2a';
          }}
        >
          Clear All
        </button>
      </div>
    </div>
  );
};
