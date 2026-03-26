import './WavyUnderline.css'

export default function WavyUnderline({ children }) {
  return (
    <span className="wavy-wrap">
      {children}
      <svg className="wavy-svg" viewBox="0 0 120 12" preserveAspectRatio="none">
        <path
          d="M0,8 Q15,0 30,8 Q45,16 60,8 Q75,0 90,8 Q105,16 120,8"
          stroke="#E8B931"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}
