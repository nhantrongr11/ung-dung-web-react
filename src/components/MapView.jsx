import { useEffect, useRef } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const HCM = [106.7009, 10.7769]; // [longitude, latitude]

function MapView({ onLocationChange, selectedLocation }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!token || !container) return;

    const initialCenter = selectedLocation
      ? [selectedLocation.lng, selectedLocation.lat]
      : HCM;

    const map = new mapboxgl.Map({
      accessToken: token,
      container,
      style: "mapbox://styles/mapbox/streets-v12",
      center: initialCenter,
      zoom: 11,
    });
    mapRef.current = map;

    const navControl = new mapboxgl.NavigationControl({
      showCompass: true,
      visualizePitch: false,
    });
    map.addControl(navControl, "top-right");

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(initialCenter)
      .addTo(map);
    markerRef.current = marker;

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: "Tìm địa điểm...",
      flyTo: false,
    });
    map.addControl(geocoder, "top-left");

    function applyLocation(lng, lat, fly = true) {
      marker.setLngLat([lng, lat]);
      if (fly) {
        map.flyTo({ center: [lng, lat], zoom: 14 });
      }
      callbackRef.current?.({ lng, lat });
    }

    function handleGeocodeResult(event) {
      const center = event?.result?.center;
      if (!Array.isArray(center) || center.length < 2) return;
      applyLocation(center[0], center[1], true);
    }

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      applyLocation(lng, lat, false);
    }

    geocoder.on("result", handleGeocodeResult);
    map.on("click", selectPoint);

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(container);

    const handleLoad = () => map.resize();
    map.on("load", handleLoad);

    const rafId = requestAnimationFrame(() => map.resize());

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      map.off("load", handleLoad);
      geocoder.off("result", handleGeocodeResult);
      map.off("click", selectPoint);

      if (map.hasControl(geocoder)) map.removeControl(geocoder);
      if (map.hasControl(navControl)) map.removeControl(navControl);

      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token]);

  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker || !selectedLocation) return;

    const nextLngLat = [selectedLocation.lng, selectedLocation.lat];
    const current = marker.getLngLat();
    const moved =
      Math.abs(current.lng - nextLngLat[0]) > 1e-5 ||
      Math.abs(current.lat - nextLngLat[1]) > 1e-5;

    if (moved) {
      marker.setLngLat(nextLngLat);
      map.easeTo({ center: nextLngLat, duration: 400 });
    }
  }, [selectedLocation]);

  if (!token) {
    return <p role="alert">Chưa cấu hình VITE_MAPBOX_TOKEN.</p>;
  }

  return (
    <div
      ref={containerRef}
      className="map-container"
      aria-label="Bản đồ chọn vị trí"
    />
  );
}

export default MapView;
