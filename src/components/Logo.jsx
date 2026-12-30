function Logo({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="brand-logo"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="9" fill="#111827" />
      <path
        d="M7.5 11.5C7.5 10.6716 8.17157 10 9 10H23C23.8284 10 24.5 10.6716 24.5 11.5V20.5C24.5 21.3284 23.8284 22 23 22H9C8.17157 22 7.5 21.3284 7.5 20.5V11.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 11.5L16 17L23.5 11.5"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23.5" cy="9.5" r="3.5" fill="#E63946" />
    </svg>
  );
}

export default Logo;
