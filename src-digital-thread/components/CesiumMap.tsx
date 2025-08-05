import React, { useRef, useState, useEffect } from 'react';
import { Viewer } from 'resium';
import { Cartesian3, ScreenSpaceEventHandler, ScreenSpaceEventType, Cartographic, Math as CesiumMath } from 'cesium';
import { initializeCesium } from '../utils/cesiumInit';
import CesiumErrorBoundary from './CesiumErrorBoundary';
import { TestLocation } from '../types/locations';
import 'cesium/Build/Cesium/Widgets/widgets.css';

interface CesiumMapProps {
  selectedLocation: TestLocation | null;
  width?: number;
  height?: number;
  cameraHeight?: number;
}

const CesiumMapComponent: React.FC<CesiumMapProps> = ({ selectedLocation, width = 400, height = 300, cameraHeight }) => {
  const [lat, setLat] = useState(0);
  const [lng, setLng] = useState(0);
  const [alt, setAlt] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const viewerRef = useRef<any>(null);

  const handleViewerRef = (ref: any) => {
    try {
      viewerRef.current = ref;
      if (ref && ref.cesiumElement) {
        setIsLoaded(true);
      }
    } catch (err) {
      setError('Error setting viewer ref');
    }
  };

  useEffect(() => {
    try {
      initializeCesium();
    } catch (err) {
      setError('Failed to initialize Cesium');
    }
  }, []);

  useEffect(() => {
    if (!viewerRef.current || !isLoaded) return;
    try {
      const viewer = viewerRef.current.cesiumElement;
      if (!viewer) return;
      const handler = new ScreenSpaceEventHandler(viewer.scene.canvas);
      handler.setInputAction((movement: any) => {
        const cartesian = viewer.camera.pickEllipsoid(movement.endPosition);
        if (cartesian) {
          const cartographic = Cartographic.fromCartesian(cartesian);
          setLat(CesiumMath.toDegrees(cartographic.latitude));
          setLng(CesiumMath.toDegrees(cartographic.longitude));
          setAlt(cartographic.height);
        }
      }, ScreenSpaceEventType.MOUSE_MOVE);
      return () => {
        if (handler && !handler.isDestroyed()) {
          handler.destroy();
        }
      };
    } catch (err) {
      setError('Failed to set up mouse handler');
    }
  }, [isLoaded]);

  // Camera movement effect
  useEffect(() => {
    if (!viewerRef.current || !isLoaded || !selectedLocation) return;
    const viewer = viewerRef.current.cesiumElement;
    if (!viewer) return;
    const heightToUse = cameraHeight !== undefined ? cameraHeight : (selectedLocation.coordinates.altitude + 700);
    viewer.camera.flyTo({
      destination: Cartesian3.fromDegrees(
        selectedLocation.coordinates.longitude,
        selectedLocation.coordinates.latitude,
        heightToUse
      ),
      duration: 2,
      complete: function() {
        viewer.camera.setView({
          orientation: {
            heading: 0,
            pitch: CesiumMath.toRadians(-90),
            roll: 0
          }
        });
      }
    });
  }, [selectedLocation, isLoaded, cameraHeight]);

  // Overlay: show selectedLocation's coordinates and camera height
  return (
    <div className="relative rounded-lg overflow-hidden shadow-lg" style={{ width, height }}>
      <Viewer
        ref={handleViewerRef}
        full={false}
        style={{ width: '100%', height: '100%' }}
        baseLayerPicker={false}
        timeline={false}
        animation={false}
        navigationHelpButton={false}
        geocoder={false}
        homeButton={false}
        sceneModePicker={false}
        infoBox={false}
        selectionIndicator={false}
      />
      {/* Coordinates Display */}
      {selectedLocation && (
        <div className="absolute bottom-2 left-2 bg-black/70 text-white px-3 py-1 rounded text-sm pointer-events-none z-10">
          <div>Lat: {selectedLocation.coordinates.latitude.toFixed(5)}</div>
          <div>Lng: {selectedLocation.coordinates.longitude.toFixed(5)}</div>
          <div>Height: {(cameraHeight !== undefined ? cameraHeight : 700).toLocaleString()} m</div>
        </div>
      )}
    </div>
  );
};

const CesiumMap: React.FC<CesiumMapProps> = (props) => {
  return (
    <CesiumErrorBoundary>
      <CesiumMapComponent {...props} />
    </CesiumErrorBoundary>
  );
};

export default CesiumMap; 