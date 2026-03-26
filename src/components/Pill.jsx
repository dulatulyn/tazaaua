export default function Pill({ children }) {
  return (
    <span style={{
      display: 'inline-block',
      background: 'rgba(74, 144, 217, 0.1)',
      color: '#4A90D9',
      padding: '6px 16px',
      borderRadius: '999px',
      fontSize: '14px',
      fontWeight: 500,
    }}>
      {children}
    </span>
  )
}
