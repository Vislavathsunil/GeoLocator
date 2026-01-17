import L from 'leaflet';

export type ShapeType = 'circle' | 'rectangle' | 'polygon' | 'linestring';

export interface DrawnFeature {
  id: string;
  type: ShapeType;
  layer: L.Layer;
  geoJson: GeoJSON.Feature;
}

export interface ShapeConfig {
  max: number;
  color: string;
  icon: string;
}

export interface ShapeCounts {
  circle: number;
  rectangle: number;
  polygon: number;
  linestring: number;
}

export const SHAPE_CONFIGS: Record<ShapeType, ShapeConfig> = {
  circle: { max: 10, color: '#3b82f6', icon: '⭕' },
  rectangle: { max: 10, color: '#10b981', icon: '▢' },
  polygon: { max: 10, color: '#8b5cf6', icon: '⬟' },
  linestring: { max: 12, color: '#f59e0b', icon: '〰️' },
};
