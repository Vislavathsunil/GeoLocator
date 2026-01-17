import { useState, useCallback } from 'react';
import L from 'leaflet';
import { type DrawnFeature, type ShapeType, type ShapeCounts, SHAPE_CONFIGS } from '../services';
import { checkOverlap, layerToGeoJSON } from '../utils/geometryUtils';

export const useMapDrawing = (drawnItemsRef: React.MutableRefObject<L.FeatureGroup>) => {
  const [features, setFeatures] = useState<DrawnFeature[]>([]);
  const [counts, setCounts] = useState<ShapeCounts>({
    circle: 0,
    rectangle: 0,
    polygon: 0,
    linestring: 0,
  });
  const [error, setError] = useState<string>('');

  /**
   * Shows an error message for 3-4 seconds
   */
  const showError = useCallback((message: string, duration: number = 3000) => {
    setError(message);
    setTimeout(() => setError(''), duration);
  }, []);

  /**
   * Checks if a shape can be drawn based on max limits
   */
  const canDrawShape = useCallback(
    (shapeType: ShapeType): boolean => {
      const config = SHAPE_CONFIGS[shapeType];
      if (counts[shapeType] >= config.max) {
        showError(`Maximum ${config.max} ${shapeType}s allowed`);
        return false;
      }
      return true;
    },
    [counts, showError]
  );

  /**
   * Validates and processes a newly drawn feature
   * Returns the processed GeoJSON or null if invalid
   */
  const validateFeature = useCallback(
    (layer: L.Layer, shapeType: ShapeType): GeoJSON.Feature | null => {
      let geoJson = layerToGeoJSON(layer, shapeType);

       
      if (shapeType === 'linestring') {
        return geoJson;
      }

       
      for (const existingFeature of features) {
        if (existingFeature.type === 'linestring') continue;

        const overlapResult = checkOverlap(
          geoJson,
          existingFeature.geoJson,
          shapeType,
          existingFeature.type
        );

         
        if (overlapResult.isFullyContained) {
          showError(
            `Cannot draw: ${shapeType} is fully enclosed by existing ${existingFeature.type}`,
            4000
          );
          return null;
        }

        
        if (overlapResult.isFullyContaining) {
          showError(
            `Cannot draw: ${shapeType} fully encloses existing ${existingFeature.type}`,
            4000
          );
          return null;
        }

         
        if (overlapResult.hasOverlap && overlapResult.trimmedGeometry) {
          geoJson.geometry = overlapResult.trimmedGeometry;
          showError(`${shapeType} auto-trimmed to avoid overlap`);
        }
      }

      return geoJson;
    },
    [features, showError]
  );

  
  const addFeature = useCallback(
    (layer: L.Layer, shapeType: ShapeType): boolean => {
      if (!canDrawShape(shapeType)) {
        return false;
      }

      const geoJson = validateFeature(layer, shapeType);
      if (!geoJson) {
        return false;
      }

      
      if (geoJson !== layerToGeoJSON(layer, shapeType)) {
        drawnItemsRef.current.removeLayer(layer);

        const trimmedLayer = L.geoJSON(geoJson, {
          style: {
            color: SHAPE_CONFIGS[shapeType].color,
            fillOpacity: 0.3,
          },
        }).getLayers()[0];

        trimmedLayer.addTo(drawnItemsRef.current);
        layer = trimmedLayer;
      }

      
      layer.addTo(drawnItemsRef.current);

       
      const feature: DrawnFeature = {
        id: `${shapeType}-${Date.now()}`,
        type: shapeType,
        layer,
        geoJson,
      };

      setFeatures((prev) => [...prev, feature]);
      setCounts((prev) => ({ ...prev, [shapeType]: prev[shapeType] + 1 }));

      return true;
    },
    [canDrawShape, validateFeature, drawnItemsRef]
  );

  
  const deleteFeature = useCallback(
    (featureId: string) => {
      const feature = features.find((f) => f.id === featureId);
      if (feature) {
        drawnItemsRef.current.removeLayer(feature.layer);
        setFeatures((prev) => prev.filter((f) => f.id !== featureId));
        setCounts((prev) => ({ ...prev, [feature.type]: prev[feature.type] - 1 }));
      }
    },
    [features, drawnItemsRef]
  );

   
  const clearAll = useCallback(() => {
    drawnItemsRef.current.clearLayers();
    setFeatures([]);
    setCounts({ circle: 0, rectangle: 0, polygon: 0, linestring: 0 });
  }, [drawnItemsRef]);

  return {
    features,
    counts,
    error,
    addFeature,
    deleteFeature,
    clearAll,
    canDrawShape,
  };
};
