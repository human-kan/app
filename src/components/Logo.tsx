import React from 'react';

interface LogoProps {
  size?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

const Logo: React.FC<LogoProps> = ({ size = 24, className = '', style = {} }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ borderRadius: '20%', flexShrink: 0, ...style }}
      aria-label="SAI: Smthin' Assistive Intelligence Logo"
    >
      <rect width="100" height="100" rx="20" fill="#000000" />
      <path d="M44 20H75L44 40L67 45L33 75L51 52L28 46L44 20Z" fill="#FFFFFF" />
      <path d="M54.5 68L63 53H70L71 68H66.5L66.2 64.5H60.8L58.9 68H54.5ZM62.2 61.5H65.9L65.7 56.4L62.2 61.5Z" fill="#FFFFFF" />
      <path d="M75.5 53H80.5V65.5L78 68H75.5V53Z" fill="#FFFFFF" />
    </svg>
  );
};

export default Logo;
