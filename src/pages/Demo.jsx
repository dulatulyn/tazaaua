import { useState, useCallback, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import Navbar from '../components/Navbar'
import AiChat from '../components/AiChat'
import { useStrings } from '../LangContext'
import 'leaflet/dist/leaflet.css'
import './Demo.css'

const ALMATY_CENTER = [43.261, 76.943]
const OVERLAY_BOUNDS = [[42.90, 76.40], [43.65, 77.50]]

// Almaty city ellipse (for boundary fade)
const CITY_LAT = 43.265
const CITY_LNG = 76.945
const CITY_RX = 0.12   // ~13 km east-west
const CITY_RY = 0.095  // ~10 km north-south

// Named stations for click-to-inspect
const STATIONS = [
  { lat: 43.155, lng: 76.930, city: "Медеу (мұзайдын)", temp: 13, humidity: 58, wind: 3.1 },
  { lat: 43.160, lng: 76.980, city: "Шымбұлақ жолы", temp: 12, humidity: 60, wind: 3.5 },
  { lat: 43.175, lng: 76.950, city: "Көктөбе", temp: 15, humidity: 50, wind: 2.9 },
  { lat: 43.185, lng: 76.890, city: "Бостандық ауданы", temp: 18, humidity: 42, wind: 1.8 },
  { lat: 43.190, lng: 76.940, city: "Әл-Фараби даңғылы", temp: 19, humidity: 38, wind: 1.5 },
  { lat: 43.195, lng: 76.980, city: "Назарбаев университеті", temp: 18, humidity: 40, wind: 1.7 },
  { lat: 43.200, lng: 76.840, city: "Орбита-1", temp: 19, humidity: 36, wind: 1.4 },
  { lat: 43.205, lng: 76.910, city: "Абай даңғылы (батыс)", temp: 20, humidity: 34, wind: 1.2 },
  { lat: 43.210, lng: 76.950, city: "Абай — Достық", temp: 20, humidity: 33, wind: 1.1 },
  { lat: 43.220, lng: 76.860, city: "Әуезов ауданы", temp: 20, humidity: 32, wind: 1.0 },
  { lat: 43.225, lng: 76.910, city: "Алмалы ауданы", temp: 21, humidity: 30, wind: 0.9 },
  { lat: 43.230, lng: 76.950, city: "Гоголь — Панфилов", temp: 21, humidity: 29, wind: 0.8 },
  { lat: 43.238, lng: 76.946, city: "Алматы орталығы", temp: 21, humidity: 28, wind: 0.7 },
  { lat: 43.245, lng: 76.890, city: "Райымбек — Сейфуллин", temp: 22, humidity: 26, wind: 0.6 },
  { lat: 43.248, lng: 76.950, city: "Райымбек даңғылы", temp: 22, humidity: 25, wind: 0.5 },
  { lat: 43.258, lng: 76.900, city: "Сейфуллин — Шевченко", temp: 23, humidity: 24, wind: 0.5 },
  { lat: 43.260, lng: 76.950, city: "Ташкент — Сейфуллин", temp: 23, humidity: 24, wind: 0.4 },
  { lat: 43.268, lng: 76.860, city: "Алатау ауданы", temp: 23, humidity: 24, wind: 0.6 },
  { lat: 43.270, lng: 76.930, city: "Қалқаман", temp: 23, humidity: 23, wind: 0.4 },
  { lat: 43.275, lng: 76.980, city: "Түрксіб ауданы", temp: 23, humidity: 22, wind: 0.4 },
  { lat: 43.290, lng: 76.870, city: "ТЭЦ-1 маңы", temp: 24, humidity: 20, wind: 0.3 },
  { lat: 43.288, lng: 76.930, city: "Түрксіб — Жібек жолы", temp: 24, humidity: 21, wind: 0.4 },
  { lat: 43.290, lng: 76.980, city: "Түрксіб ауданы (солтүстік)", temp: 24, humidity: 21, wind: 0.3 },
  { lat: 43.300, lng: 76.840, city: "Бұрындай", temp: 23, humidity: 23, wind: 0.6 },
  { lat: 43.305, lng: 76.910, city: "ТЭЦ-2 маңы", temp: 25, humidity: 18, wind: 0.3 },
  { lat: 43.305, lng: 76.970, city: "Өндірістік аймақ", temp: 24, humidity: 19, wind: 0.3 },
  { lat: 43.305, lng: 77.090, city: "ТЭЦ-3 маңы", temp: 24, humidity: 19, wind: 0.3 },
  { lat: 43.320, lng: 76.940, city: "Первомай", temp: 24, humidity: 21, wind: 0.4 },
  { lat: 43.330, lng: 76.900, city: "Іле ауданы", temp: 22, humidity: 25, wind: 0.8 },
  { lat: 43.340, lng: 77.110, city: "Өтеген батыр", temp: 19, humidity: 32, wind: 1.5 },
  { lat: 43.250, lng: 77.070, city: "Жетісу ауданы", temp: 21, humidity: 29, wind: 0.9 },
  { lat: 43.235, lng: 77.050, city: "Жетісу (оңтүстік)", temp: 20, humidity: 31, wind: 1.1 },
  { lat: 43.300, lng: 77.030, city: "Құлжа жолы", temp: 23, humidity: 23, wind: 0.5 },
  { lat: 43.240, lng: 76.810, city: "Әуезов (орталық)", temp: 22, humidity: 27, wind: 0.7 },
  { lat: 43.270, lng: 76.790, city: "Наурызбай ауданы", temp: 22, humidity: 27, wind: 0.9 },
]

// ── Procedural noise for organic patterns ──
function hash(x, y) {
  let h = x * 374761393 + y * 668265263
  h = (h ^ (h >> 13)) * 1274126177
  return (h ^ (h >> 16)) & 0x7fffffff
}

function smoothNoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y)
  const fx = x - ix, fy = y - iy
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const n00 = (hash(ix, iy) / 0x7fffffff) * 2 - 1
  const n10 = (hash(ix + 1, iy) / 0x7fffffff) * 2 - 1
  const n01 = (hash(ix, iy + 1) / 0x7fffffff) * 2 - 1
  const n11 = (hash(ix + 1, iy + 1) / 0x7fffffff) * 2 - 1
  return (n00 * (1 - sx) + n10 * sx) * (1 - sy) + (n01 * (1 - sx) + n11 * sx) * sy
}

function fbm(x, y, octaves = 5) {
  let val = 0, amp = 0.5, freq = 1
  for (let i = 0; i < octaves; i++) {
    val += amp * smoothNoise(x * freq, y * freq)
    amp *= 0.5
    freq *= 2.1
  }
  return val
}

// ── AQI model for Almaty ──
// Hotspots: ТЭЦ-1 (43.290, 76.870), ТЭЦ-2 (43.305, 76.910), ТЭЦ-3 (43.305, 77.090)
// Roads: Райымбек (lat≈43.248), Ташкент (lat≈43.260)
function getModelAqi(lat, lng) {
  // 1) Base: latitude gradient (south=clean mountains, north=industrial)
  const latNorm = (lat - 43.14) / (43.40 - 43.14) // 0=south, 1=north
  const base = 20 + latNorm * 130 // 20..150

  // 2) Hotspots (ТЭЦ, industrial zones)
  const hotspots = [
    { lat: 43.290, lng: 76.870, r: 0.025, strength: 55 },  // ТЭЦ-1
    { lat: 43.305, lng: 76.910, r: 0.030, strength: 70 },  // ТЭЦ-2
    { lat: 43.305, lng: 77.090, r: 0.025, strength: 60 },  // ТЭЦ-3
    { lat: 43.275, lng: 76.980, r: 0.020, strength: 35 },  // Түрксіб
    { lat: 43.320, lng: 76.940, r: 0.020, strength: 30 },  // Первомай өндіріс
    { lat: 43.305, lng: 76.970, r: 0.022, strength: 45 },  // Өндірістік аймақ
  ]
  let hotspotVal = 0
  for (const h of hotspots) {
    const dx = (lng - h.lng) * 1.5 // longitude is narrower at this latitude
    const dy = lat - h.lat
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist < h.r * 3) {
      hotspotVal += h.strength * Math.exp(-dist * dist / (2 * h.r * h.r))
    }
  }

  // 3) Road corridors (east-west bands of higher AQI)
  const roads = [
    { lat: 43.248, width: 0.006, strength: 25 },  // Райымбек
    { lat: 43.260, width: 0.005, strength: 20 },  // Ташкент
    { lat: 43.210, width: 0.005, strength: 15 },  // Абай
    { lat: 43.230, width: 0.004, strength: 12 },  // Толе Би
  ]
  let roadVal = 0
  for (const rd of roads) {
    const d = Math.abs(lat - rd.lat)
    if (d < rd.width * 4) {
      roadVal += rd.strength * Math.exp(-d * d / (2 * rd.width * rd.width))
    }
  }

  // 4) Wind-like flow noise (angled, stretched)
  const angle = 0.6 // wind from SW
  const rx = (lng - 76.9) * Math.cos(angle) - (lat - 43.25) * Math.sin(angle)
  const ry = (lng - 76.9) * Math.sin(angle) + (lat - 43.25) * Math.cos(angle)
  const noise = fbm(rx * 35, ry * 55, 5) * 28 // wind streaks

  // 5) Fine detail noise
  const detail = fbm(lat * 120 + 7.3, lng * 120 + 3.1, 3) * 12

  const raw = base + hotspotVal + roadVal + noise + detail
  return Math.max(5, Math.min(250, Math.round(raw)))
}

function getModelPollutant(lat, aqi) {
  if (aqi > 150) {
    // Near ТЭЦ → SO₂ or PM2.5
    if (lat > 43.28) return Math.random() > 0.4 ? 's2' : 'p2'
    return 'n2'
  }
  if (aqi > 100) return Math.random() > 0.3 ? 'p2' : 'n2'
  if (aqi > 60) return 'p2'
  return 'p2'
}

function getModelTemp(lat) {
  // Mountains cooler, north warmer (inversion)
  const t = (lat - 43.14) / (43.40 - 43.14)
  return Math.round(12 + t * 13 + (Math.random() - 0.5) * 2)
}

function getModelHumidity(lat) {
  const t = (lat - 43.14) / (43.40 - 43.14)
  return Math.round(60 - t * 40 + (Math.random() - 0.5) * 6)
}

// ── AQI color/label utils ──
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

function aqiToRgba(aqi) {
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

function findNearest(lat, lng) {
  let best = null, minDist = Infinity
  for (const st of STATIONS) {
    const d = (st.lat - lat) ** 2 + (st.lng - lng) ** 2
    if (d < minDist) { minDist = d; best = st }
  }
  return best
}

// ── Render heatmap overlay procedurally ──
function renderOverlayImage() {
  const [[latMin, lngMin], [latMax, lngMax]] = OVERLAY_BOUNDS
  const w = 400, h = 300
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d')
  const imgData = ctx.createImageData(w, h)
  const data = imgData.data

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const lng = lngMin + (px / w) * (lngMax - lngMin)
      const lat = latMax - (py / h) * (latMax - latMin)

      // City boundary ellipse fade
      const ex = (lng - CITY_LNG) / CITY_RX
      const ey = (lat - CITY_LAT) / CITY_RY
      const ellipseDist = Math.sqrt(ex * ex + ey * ey)

      // Smooth fade: full opacity inside, fade 1.0→0.0 from edge to 1.6× radius
      let alpha
      if (ellipseDist < 0.85) {
        alpha = 1
      } else if (ellipseDist < 1.5) {
        const t = (ellipseDist - 0.85) / (1.5 - 0.85)
        alpha = 1 - t * t // quadratic fade
      } else {
        alpha = 0
      }

      if (alpha <= 0) {
        const idx = (py * w + px) * 4
        data[idx + 3] = 0
        continue
      }

      const aqi = getModelAqi(lat, lng)
      const [r, g, b] = aqiToRgba(aqi)
      const idx = (py * w + px) * 4
      data[idx] = r
      data[idx + 1] = g
      data[idx + 2] = b
      data[idx + 3] = Math.round(155 * alpha)
    }
  }

  ctx.putImageData(imgData, 0, 0)

  // Blur for smoother look
  const canvas2 = document.createElement('canvas')
  canvas2.width = w; canvas2.height = h
  const ctx2 = canvas2.getContext('2d')
  ctx2.filter = 'blur(3px)'
  ctx2.drawImage(canvas, 0, 0)
  return canvas2.toDataURL()
}

function PollutionOverlay() {
  const map = useMap()
  const layerRef = useRef(null)

  useEffect(() => {
    const url = renderOverlayImage()
    if (layerRef.current) map.removeLayer(layerRef.current)
    layerRef.current = L.imageOverlay(url, OVERLAY_BOUNDS, {
      opacity: 0.6, interactive: false,
    }).addTo(map)
    return () => { if (layerRef.current) map.removeLayer(layerRef.current) }
  }, [map])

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
  const [selectedPoint, setSelectedPoint] = useState(null)
  const [pointData, setPointData] = useState(null)

  const handleMapClick = useCallback((latlng) => {
    const { lat, lng } = latlng
    setSelectedPoint([lat, lng])

    // Find nearest named station for city name, compute AQI from model
    const nearest = findNearest(lat, lng)
    const aqi = getModelAqi(lat, lng)
    const pollutant = getModelPollutant(lat, aqi)
    const temp = getModelTemp(lat)
    const humidity = getModelHumidity(lat)

    setPointData({
      city: nearest ? nearest.city : 'Алматы',
      aqi,
      mainPollutant: pollutant,
      temp,
      humidity,
      wind: nearest ? nearest.wind : 1.0,
      time: '2026-04-15T09:00:00.000Z',
    })
  }, [])

  function handleLocateMe() {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        handleMapClick({ lat: latitude, lng: longitude })
      },
      () => alert(s.demo.geoError)
    )
  }

  const aqi = pointData?.aqi

  // Build context string for AI chat
  const aiContext = pointData
    ? `Таңдалған аймақ: ${pointData.city}. AQI: ${pointData.aqi}. Негізгі ластаушы: ${pollutantName(pointData.mainPollutant)}. Температура: ${pointData.temp}°C. Ылғалдылық: ${pointData.humidity}%.`
    : ''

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
                <div className="metric"><span className="metric-label">{s.demo.pollutant}</span><span className="metric-value">{pollutantName(pointData.mainPollutant)}</span></div>
                <div className="metric"><span className="metric-label">Temp</span><span className="metric-value">{pointData.temp}°C</span></div>
                <div className="metric"><span className="metric-label">Humidity</span><span className="metric-value">{pointData.humidity}%</span></div>
              </div>
              <div className="result-advice"><strong>{s.demo.advice}:</strong><p>{getAqiAdvice(aqi, s)}</p></div>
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
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <PollutionOverlay />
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
      <AiChat context={aiContext} />
    </div>
  )
}
