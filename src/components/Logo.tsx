interface LogoProps {
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Logo({ compact = false, size = 'md', className = '' }: LogoProps) {
  return (
    <span className={`logo logo-${size} ${className}`}>
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M6.2 18V6l11.6 12V6" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="17.8" cy="6" r="1.8" fill="currentColor" />
        </svg>
      </span>
      {!compact && (
        <span className="logo-word">
          <span className="logo-name">NEXUS</span>
          <span className="logo-tag">Web Studio</span>
        </span>
      )}
    </span>
  );
}
