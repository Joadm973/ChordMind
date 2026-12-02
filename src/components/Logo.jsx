export default function Logo({ size = 32, className = '' }) {
  return (
    <img
      alt=""
      width={size}
      height={size}
      className={className}
      src="/favicon.svg"
    />
  )
}
