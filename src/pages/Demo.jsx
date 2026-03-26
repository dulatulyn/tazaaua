import { useState, useEffect, useCallback, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import Navbar from '../components/Navbar'
import { useStrings } from '../LangContext'
import cachedData from '../data/iqair-cache.json'
import 'leaflet/dist/leaflet.css'
import './Demo.css'

const ALMATY_CENTER = [43.238, 76.946]
const IQAIR_KEY = import.meta.env.VITE_IQAIR_KEY
const OVERLAY_BOUNDS = [[42.60, 76.00], [43.90, 77.90]]
const REFRESH_INTERVAL = 30 * 60 * 1000 // 30 min
const ACTIVE_HOURS = [8, 22] // refresh only 8:00–22:00

const CACHED_CENTER_AQI = cachedData.data.find(
  (d) => d.lat === 43.238 && d.lng === 76.946
)?.aqi || 119

// Fetch fresh AQI for center, scale all cached points proportionally
async function refreshData() {
  if (!IQAIR_KEY) return cachedData.data

  const hour = new Date().getHours()
  if (hour < ACTIVE_HOURS[0] || hour >= ACTIVE_HOURS[1]) return null // outside active hours

  try {
    const res = await fetch(
      `https://api.airvisual.com/v2/nearest_city?lat=43.238&lon=76.946&key=${IQAIR_KEY}`
    )
    const json = await res.json()
    if (json.status === 'success') {
      const freshAqi = json.data.current.pollution.aqius
      const ratio = freshAqi / CACHED_CENTER_AQI
      return cachedData.data.map((d) => ({
        ...d,
        aqi: Math.max(1, Math.min(500, Math.round(d.aqi * ratio))),
        time: json.data.current.pollution.ts,
      }))
    }
  } catch {
    // API failed
  }
  return null
}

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

function aqiToRgba(aqi, alpha) {
  const stops = [
    [0, 34, 197, 94], [50, 34, 197, 94],
    [51, 234, 179, 8], [100, 234, 179, 8],
    [101, 249, 115, 22], [150, 249, 115, 22],
    [151, 239, 68, 68], [200, 239, 68, 68],
    [201, 168, 85, 247], [300, 168, 85, 247],
    [301, 153, 27, 27], [500, 153, 27, 27],
  ]
  const clamped = Math.max(0, Math.min(500, aqi))
  let lo = stops[0], hi = stops[stops.length - 1]
  for (let i = 0; i < stops.length - 1; i++) {
    if (clamped >= stops[i][0] && clamped <= stops[i + 1][0]) {
      lo = stops[i]; hi = stops[i + 1]; break
    }
  }
  const range = hi[0] - lo[0] || 1
  const t = (clamped - lo[0]) / range
  return [
    Math.round(lo[1] + t * (hi[1] - lo[1])),
    Math.round(lo[2] + t * (hi[2] - lo[2])),
    Math.round(lo[3] + t * (hi[3] - lo[3])),
    alpha,
  ]
}

function pollutantName(code) {
  const m = { p2: 'PM2.5', p1: 'PM10', o3: 'O₃', n2: 'NO₂', s2: 'SO₂', co: 'CO' }
  return m[code] || code
}

function createPointIcon(aqi) {
  const color = getAqiColor(aqi)
  return L.divIcon({
    className: 'aqi-marker',
    html: `<div style="
      background: ${color}; color: white;
      width: 44px; height: 44px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 13px; font-family: Inter, sans-serif;
      box-shadow: 0 2px 12px ${color}88; border: 3px solid white;
    ">${aqi}</div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  })
}

function findNearest(stations, lat, lng) {
  let best = null, minDist = Infinity
  for (const st of stations) {
    const d = (st.lat - lat) ** 2 + (st.lng - lng) ** 2
    if (d < minDist) { minDist = d; best = st }
  }
  return best
}


function renderOverlayImage(stations) {
  const [[latMin, lngMin], [latMax, lngMax]] = OVERLAY_BOUNDS
  const w = 200, h = 120
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d')
  const imgData = ctx.createImageData(w, h)
  const data = imgData.data

  const stPx = stations.map((st) => ({
    x: ((st.lng - lngMin) / (lngMax - lngMin)) * w,
    y: ((latMax - st.lat) / (latMax - latMin)) * h,
    aqi: st.aqi,
  }))

  const power = 3

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      let wSum = 0, vSum = 0, minDist = Infinity

      for (const st of stPx) {
        const dx = px - st.x, dy = py - st.y
        const distSq = dx * dx + dy * dy
        const dist = Math.sqrt(distSq)
        if (dist < minDist) minDist = dist
        if (distSq < 1) { vSum = st.aqi; wSum = 1; break }
        const wt = 1 / Math.pow(distSq, power / 2)
        wSum += wt; vSum += wt * st.aqi
      }

      const aqi = wSum > 0 ? Math.round(vSum / wSum) : 0
      const fade = minDist < 30 ? 1 : Math.max(0, 1 - (minDist - 30) / 40)
      const [r, g, b] = aqiToRgba(aqi, 255)
      const idx = (py * w + px) * 4
      data[idx] = r; data[idx + 1] = g; data[idx + 2] = b
      data[idx + 3] = Math.round(170 * fade)
    }
  }

  ctx.putImageData(imgData, 0, 0)
  return canvas.toDataURL()
}

function PollutionOverlay({ stations }) {
  const map = useMap()
  const layerRef = useRef(null)

  useEffect(() => {
    if (!stations.length) return
    const url = renderOverlayImage(stations)
    if (layerRef.current) map.removeLayer(layerRef.current)
    layerRef.current = L.imageOverlay(url, OVERLAY_BOUNDS, {
      opacity: 0.55, interactive: false,
    }).addTo(map)
    return () => { if (layerRef.current) map.removeLayer(layerRef.current) }
  }, [stations, map])

  return null
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({ click(e) { onMapClick(e.latlng) } })
  return null
}

function FlyToPoint({ position }) {
  const map = useMap()
  if (position) map.flyTo(position, 13, { duration: 1 })
  return null
}

export default function Demo() {
  const s = useStrings()
  const [stations, setStations] = useState(cachedData.data)
  const [lastUpdate, setLastUpdate] = useState(cachedData.ts)
  const [selectedPoint, setSelectedPoint] = useState(null)
  const [pointData, setPointData] = useState(null)

  // Refresh on mount + every 30 min (8:00–22:00)
  useEffect(() => {
    let interval
    const doRefresh = async () => {
      const fresh = await refreshData()
      if (fresh) {
        setStations(fresh)
        setLastUpdate(Date.now())
      }
    }
    doRefresh()
    interval = setInterval(doRefresh, REFRESH_INTERVAL)
    return () => clearInterval(interval)
  }, [])

  const handleMapClick = useCallback((latlng) => {
    setSelectedPoint([latlng.lat, latlng.lng])
    const nearest = findNearest(stations, latlng.lat, latlng.lng)
    if (nearest) setPointData(nearest)
  }, [stations])

  function handleLocateMe() {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setSelectedPoint([latitude, longitude])
        const nearest = findNearest(stations, latitude, longitude)
        if (nearest) setPointData(nearest)
      },
      () => alert(s.demo.geoError)
    )
  }

  const aqi = pointData?.aqi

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

          {pointData && (
            <div className="demo-result">
              <div className="result-station">{pointData.city}</div>
              <div className="result-aqi-box" style={{ background: getAqiColor(aqi) }}>
                <span className="result-aqi-value">{aqi}</span>
                <span className="result-aqi-label">{getAqiLabel(aqi, s)}</span>
              </div>
              <div className="result-metrics">
                <div className="metric"><span className="metric-label">{s.demo.pollutant || 'Негізгі'}</span><span className="metric-value">{pollutantName(pointData.mainPollutant)}</span></div>
                <div className="metric"><span className="metric-label">🌡️</span><span className="metric-value">{pointData.temp}°C</span></div>
                <div className="metric"><span className="metric-label">💧</span><span className="metric-value">{pointData.humidity}%</span></div>
              </div>
              <div className="result-advice"><strong>{s.demo.advice}:</strong><p>{getAqiAdvice(aqi, s)}</p></div>
              {pointData.time && <div className="result-time">{s.demo.updated}: {new Date(pointData.time).toLocaleString('kk-KZ')}</div>}
            </div>
          )}

          {!pointData && (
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
          <MapContainer center={ALMATY_CENTER} zoom={12} className="demo-map" zoomControl={false}>
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a> | <a href="https://www.iqair.com/">IQAir</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <PollutionOverlay stations={stations} />
            <MapClickHandler onMapClick={handleMapClick} />
            {selectedPoint && <FlyToPoint position={selectedPoint} />}

            {selectedPoint && pointData && (
              <Marker position={selectedPoint} icon={createPointIcon(aqi)}>
                <Popup>
                  <div className="popup-content">
                    <strong>{pointData.city}</strong>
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
