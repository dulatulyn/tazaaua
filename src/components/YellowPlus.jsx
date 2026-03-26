export default function YellowPlus({ size = '0.7em' }) {
  return (
    <span style={{
      color: '#E8B931',
      fontSize: size,
      fontWeight: 300,
      marginLeft: '6px',
      userSelect: 'none',
    }}>
      +
    </span>
  )
}
