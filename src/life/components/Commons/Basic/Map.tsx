import React, { useEffect, useRef } from "react";
import { GoogleMap, useLoadScript } from "@react-google-maps/api";

// Définir les styles et options pour la carte
const mapContainerStyle = {
  width: "50%",
  height: "500px",
};

interface MapProps {
  latitude: number;
  longitude: number;
}

const Map: React.FC<MapProps> = ({ latitude, longitude }) => {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: "AIzaSyCOWqzOePEoJcn2xFhjB7USKuM5ypdFNbI", // Remplacez par votre clé API Google Maps
    libraries: [],
  });

  const mapOptions: google.maps.MapOptions = {
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    rotateControl: false,
    scaleControl: false,
    zoomControl: true,
    mapTypeId: "roadmap", // ✅ important
    disableDefaultUI: true, // déjà présent
  };

  const mapRef = useRef<google.maps.Map | null>(null);
  const advancedMarkerRef =
    useRef<google.maps.marker.AdvancedMarkerElement | null>(null);

  useEffect(() => {
    if (isLoaded && mapRef.current) {
      const map = mapRef.current;

      // Création d'un contenu personnalisé pour le marqueur
      const markerElement = document.createElement("div");
      markerElement.textContent = "📍"; // Emoji ou texte pour le marqueur
      markerElement.style.fontSize = "24px";
      markerElement.style.color = "red"; // Exemple de style

      // Création de l'instance AdvancedMarkerElement
      const advancedMarker = new google.maps.marker.AdvancedMarkerElement({
        position: { lat: latitude, lng: longitude },
        map, // Attacher le marqueur à la carte
        content: markerElement, // Ajouter le contenu personnalisé
      });

      // Stocker l'instance dans la référence
      advancedMarkerRef.current = advancedMarker;
    }
  }, [isLoaded, latitude, longitude]);

  if (loadError) return <div>Erreur de chargement de la carte.</div>;
  if (!isLoaded) return <div>Chargement de la carte...</div>;

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={{ lat: latitude, lng: longitude }}
      zoom={12}
      options={mapOptions}
      onLoad={(map) => {
        mapRef.current = map;
      }}
    />
  );
};

export default Map;
