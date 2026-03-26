import { useState, useEffect, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import Navbar from '../components/Navbar'
import { useStrings } from '../LangContext'
import 'leaflet/dist/leaflet.css'
import './Demo.css'

const ALMATY_CENTER = [43.260, 76.940]
const WAQI_TOKEN = import.meta.env.VITE_WAQI_TOKEN

function getAqiColor(aqi) {
  if (aqi <= 50) return '#22c55e'
  if (aqi <= 100) return '#eab308'
  if (aqi <= 150) return '#f97316'
  if (aqi <= 200) return '#ef4444'
  if (aqi <= 300) return '#a855f7'
  return '#991b1b'
}

function getAqiLabel(aqi, s) {
  if (aqi <= 50) return s.aqi.good
  if (aqi <= 100) return s.aqi.moderate
  if (aqi <= 150) return s.aqi.sensitive
  if (aqi <= 200) return s.aqi.unhealthy
  if (aqi <= 300) return s.aqi.veryUnhealthy
  return s.aqi.hazardous
}

function getAqiAdvice(aqi, s) {
  if (aqi <= 50) return s.aqi.advice1
  if (aqi <= 100) return s.aqi.advice2
  if (aqi <= 150) return s.aqi.advice3
  if (aqi <= 200) return s.aqi.advice4
  if (aqi <= 300) return s.aqi.advice5
  return s.aqi.advice6
}

function createStationIcon(aqi) {
  const color = getAqiColor(aqi)
  return L.divIcon({
    className: 'aqi-marker',
    html: `<div style="
      background: ${color};
      color: white;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 13px;
      font-family: Inter, sans-serif;
      box-shadow: 0 2px 12px ${color}88;
      border: 3px solid white;
    ">${aqi}</div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  })
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({ click(e) { onMapClick(e.latlng) } })
  return null
}

function FlyToPoint({ position }) {
  const map = useMap()
  useEffect(() => {
    if (position) map.flyTo(position, 13, { duration: 1 })
  }, [position, map])
  return null
}

export default function Demo() {
  const s = useStrings()
  const [stations, setStations] = useState([])
  const [selectedPoint, setSelectedPoint] = useState(null)
  const [pointData, setPointData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [mapLoading, setMapLoading] = useState(true)

  useEffect(() => {
    loadStations()
  }, [])

  async function loadStations() {
    try {
      const res = await fetch(
        `https://api.waqi.info/v2/map/bounds/?latlng=42.9,76.4,43.5,77.5&token=${WAQI_TOKEN}`
      )
      const data = await res.json()
      if (data.status === 'ok') {
        setStations(
          data.data
            .filter((d) => {
              const aqi = Number(d.aqi)
              // Filter out: no data, non-numeric, and broken sensors (AQI > 400)
              return d.aqi !== '-' && !isNaN(aqi) && aqi > 0 && aqi <= 400
            })
            .map((d) => ({ ...d, aqi: Number(d.aqi) }))
        )
      }
    } catch {
      // network error — silently ignore, map shows empty state
    } finally {
      setMapLoading(false)
    }
  }

  const fetchPointInfo = useCallback(async (lat, lng) => {
    setLoading(true)
    setPointData(null)
    try {
      const res = await fetch(`https://api.waqi.info/feed/geo:${lat};${lng}/?token=${WAQI_TOKEN}`)
      const data = await res.json()
      if (data.status === 'ok' && data.data.aqi && data.data.aqi !== '-') {
        setPointData(data.data)
      }
    } catch {
      // network error — silently ignore
    } finally {
      setLoading(false)
    }
  }, [])

  function handleMapClick(latlng) {
    setSelectedPoint([latlng.lat, latlng.lng])
    fetchPointInfo(latlng.lat, latlng.lng)
  }

  function handleLocateMe() {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setSelectedPoint([latitude, longitude])
        fetchPointInfo(latitude, longitude)
      },
      () => alert(s.demo.geoError)
    )
  }

  const aqi = pointData?.aqi
  const pm25 = pointData?.iaqi?.pm25?.v
  const pm10 = pointData?.iaqi?.pm10?.v

  return (
    <div className="demo-page">
      <Navbar />
      <div className="demo-layout">
        <aside className="demo-sidebar">
          <h2>{s.demo.title}</h2>
          <p className="demo-hint">{s.demo.hint}</p>
          <button className="demo-locate" onClick={handleLocateMe}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg>
            {s.demo.locate}
          </button>

          {loading && <div className="demo-loading">{s.demo.loading}</div>}

          {pointData && !loading && (
            <div className="demo-result">
              <div className="result-station">{pointData.city?.name || s.demo.selectedPoint}</div>
              <div className="result-aqi-box" style={{ background: getAqiColor(aqi) }}>
                <span className="result-aqi-value">{aqi}</span>
                <span className="result-aqi-label">{getAqiLabel(aqi, s)}</span>
              </div>
              <div className="result-metrics">
                <div className="metric"><span className="metric-label">PM2.5</span><span className="metric-value">{pm25 != null ? pm25 : '—'}</span><span className="metric-unit">μg/m³</span></div>
                <div className="metric"><span className="metric-label">PM10</span><span className="metric-value">{pm10 != null ? pm10 : '—'}</span><span className="metric-unit">μg/m³</span></div>
                <div className="metric"><span className="metric-label">AQI</span><span className="metric-value">{aqi}</span><span className="metric-unit">index</span></div>
              </div>
              <div className="result-advice"><strong>{s.demo.advice}:</strong><p>{getAqiAdvice(aqi, s)}</p></div>
              {pointData.time?.s && <div className="result-time">{s.demo.updated}: {pointData.time.s}</div>}
            </div>
          )}

          {!pointData && !loading && (
            <div className="demo-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5"><path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <p>{s.demo.emptyText}</p>
            </div>
          )}

          <div className="aqi-legend">
            <h4>{s.demo.legendTitle}</h4>
            <div className="legend-items">
              {[
                { color: '#22c55e', label: `0-50 ${s.aqi.good}` },
                { color: '#eab308', label: `51-100 ${s.aqi.moderate}` },
                { color: '#f97316', label: `101-150 ${s.aqi.sensitive}` },
                { color: '#ef4444', label: `151-200 ${s.aqi.unhealthy}` },
                { color: '#a855f7', label: `201-300 ${s.aqi.veryUnhealthy}` },
                { color: '#991b1b', label: `300+ ${s.aqi.hazardous}` },
              ].map((item) => (
                <div className="legend-item" key={item.color}><span className="legend-color" style={{ background: item.color }} /><span>{item.label}</span></div>
              ))}
            </div>
          </div>
        </aside>

        <div className="demo-map-container">
          {mapLoading && (
            <div className="map-loading-overlay"><div className="map-spinner" /><div className="map-loading-text">{s.demo.mapLoading}</div></div>
          )}
          <MapContainer center={ALMATY_CENTER} zoom={12} className="demo-map" zoomControl={false}>
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <MapClickHandler onMapClick={handleMapClick} />
            {selectedPoint && <FlyToPoint position={selectedPoint} />}

            {stations.map((st) => (
              <Marker key={st.uid} position={[st.lat, st.lon]} icon={createStationIcon(st.aqi)}>
                <Popup>
                  <div className="popup-content">
                    <strong>{st.station.name}</strong>
                    <div style={{ color: getAqiColor(st.aqi), fontWeight: 700, marginTop: 4 }}>
                      AQI: {st.aqi} — {getAqiLabel(st.aqi, s)}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {selectedPoint && pointData && (
              <Marker position={selectedPoint} icon={createStationIcon(aqi)}>
                <Popup>
                  <div className="popup-content">
                    <strong>{pointData.city?.name || s.demo.selectedPoint}</strong>
                    <div style={{ color: getAqiColor(aqi), fontWeight: 700, marginTop: 4 }}>
                      AQI: {aqi} — {getAqiLabel(aqi, s)}
                    </div>
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>
      </div>
    </div>
  )
}
