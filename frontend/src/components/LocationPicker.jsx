import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { useEffect } from 'react'

function ClickHandler({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) })
  return null
}

function Recenter({ lat, lng }) {
  const map = useMap()
  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) map.panTo([lat, lng])
  }, [lat, lng, map])
  return null
}

export default function LocationPicker({ lat, lng, onPick }) {
  const hasPoint = Number.isFinite(lat) && Number.isFinite(lng)
  const center = hasPoint ? [lat, lng] : [7.6, 4.2] // South-west Nigeria
  return (
    <MapContainer center={center} zoom={hasPoint ? 10 : 7} className="h-72 w-full rounded-xl border border-stone-200" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onPick={onPick} />
      {hasPoint && (
        <>
          <CircleMarker center={[lat, lng]} radius={9} pathOptions={{ color: '#2f5a24', fillColor: '#4d8a3a', fillOpacity: 0.8 }} />
          <Recenter lat={lat} lng={lng} />
        </>
      )}
    </MapContainer>
  )
}
