interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "h-6 w-auto" }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 68 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id="rr-white-grad"
          x1="8"
          y1="6"
          x2="38"
          y2="35"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient
          id="rr-cyan-grad"
          x1="34"
          y1="6"
          x2="62"
          y2="35"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E0F7FF" />
          <stop offset="50%" stopColor="#67E8F9" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>

      {/* Right Cyan R */}
      <path
        d="M34.5 6.5H48.6C55.4 6.5 59.5 10.1 59.5 15.7C59.5 20.5 56.6 23.6 51.6 24.6L60.2 34.5H53.2L45.1 25.1H37.2L39.6 20.2H48.0C51.8 20.2 53.9 18.5 53.9 15.7C53.9 13.0 51.8 11.4 48.0 11.4H37.5L34.5 6.5Z"
        fill="url(#rr-cyan-grad)"
      />

      {/* Left White R (chamfered top-left, rounded bowl, left stem + diagonal kick leg) */}
      <path
        d="M8.5 6.5H26.4C33.2 6.5 37.3 10.1 37.3 15.7C37.3 20.5 34.4 23.6 29.4 24.6L38.0 34.5H31.0L22.9 25.1H15.8L13.6 27.9V34.5H8.5V26.1L13.7 20.2H25.8C29.6 20.2 31.7 18.5 31.7 15.7C31.7 13.0 29.6 11.4 25.8 11.4H12.2L8.5 6.5Z"
        fill="url(#rr-white-grad)"
      />
    </svg>
  );
}
