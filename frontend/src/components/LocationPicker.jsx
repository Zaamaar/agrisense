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

// Keep the map on Africa: no repeated world copies and no grey space past the poles when zooming out.
const BOUNDS = [[-40, -30], [40, 65]]

export default function LocationPicker({ lat, lng, onPick }) {
  const hasPoint = Number.isFinite(lat) && Number.isFinite(lng)
  const center = hasPoint ? [lat, lng] : [9.1, 8.7] // Nigeria
  return (
    <MapContainer center={center} zoom={hasPoint ? 10 : 6} minZoom={4} maxZoom={18} maxBounds={BOUNDS}
      maxBoundsViscosity={1} worldCopyJump={false} className="h-72 w-full rounded-xl border border-stone-200" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        noWrap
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
