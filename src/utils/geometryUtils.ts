import * as turf from '@turf/turf';
import L from 'leaflet';
import {type ShapeType } from '../services';

/**
 * Converts a Leaflet layer to GeoJSON with proper shape type properties
 */
export const layerToGeoJSON = (
  layer: L.Layer,
  shapeType: ShapeType
): GeoJSON.Feature => {
  let geoJson = (layer as any).toGeoJSON();

  // Special handling for circles (not natively supported in GeoJSON)
  if (shapeType === 'circle') {
    const circle = layer as L.Circle;
    const center = circle.getLatLng();
    const radius = circle.getRadius();

    // Create a polygon approximation of the circle
    const circlePolygon = turf.circle(
      [center.lng, center.lat],
      radius / 1000, // Convert to kilometers
      { steps: 64, units: 'kilometers' }
    );

    geoJson = {
      ...geoJson,
      geometry: circlePolygon.geometry,
      properties: {
        ...geoJson.properties,
        shapeType: 'circle',
        radius: radius,
        center: [center.lat, center.lng],
      },
    };
  } else {
    geoJson.properties = {
      ...geoJson.properties,
      shapeType,
    };
  }

  return geoJson;
};

/**
 * Checks if a new feature overlaps with existing features
 * Returns { hasOverlap: boolean, isFullyContained: boolean, trimmedGeometry?: any }
 */
export const checkOverlap = (
  newFeatureGeoJson: GeoJSON.Feature,
  existingFeatureGeoJson: GeoJSON.Feature,
  newShapeType: ShapeType,
  existingShapeType: ShapeType
): {
  hasOverlap: boolean;
  isFullyContained: boolean;
  isFullyContaining: boolean;
  trimmedGeometry?: any;
} => {
  const result = {
    hasOverlap: false,
    isFullyContained: false,
    isFullyContaining: false,
    trimmedGeometry: undefined,
  };

  try {
    const newFeature = turf.feature(newFeatureGeoJson.geometry);
    const existingFeature = turf.feature(existingFeatureGeoJson.geometry);

    // Check if new feature is fully contained within existing feature
    const newCentroid = turf.centroid(newFeature);
    if (turf.booleanPointInPolygon(newCentroid, existingFeature)) {
      const isFullyContained = turf.booleanContains(existingFeature, newFeature);
      if (isFullyContained) {
        result.isFullyContained = true;
        return result;
      }
    }

    // Check if existing feature is fully contained within new feature
    const existingCentroid = turf.centroid(existingFeature);
    if (turf.booleanPointInPolygon(existingCentroid, newFeature)) {
      const isFullyContaining = turf.booleanContains(newFeature, existingFeature);
      if (isFullyContaining) {
        result.isFullyContaining = true;
        return result;
      }
    }

    // Check for intersection/overlap
    const intersection = turf.intersect(
      turf.featureCollection([newFeature, existingFeature])
    );

    if (intersection) {
      result.hasOverlap = true;

      // Attempt to auto-trim by subtracting the overlapping area
      const difference = turf.difference(
        turf.featureCollection([newFeature, existingFeature])
      );

      if (difference) {
        result.trimmedGeometry = difference.geometry;
      }
    }
  } catch (err) {
    console.warn('Overlap detection error:', err);
  }

  return result;
};

/**
 * Exports features to GeoJSON format
 */
export const exportToGeoJSON = (features: any[]): string => {
  const featureCollection = {
    type: 'FeatureCollection',
    features: features.map((f) => f.geoJson),
  };

  return JSON.stringify(featureCollection, null, 2);
};

/**
 * Downloads a string as a file
 */
export const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
