'use client'

interface HeaderProps {
  onAddGame: () => void
}

export default function Header({ onAddGame }: HeaderProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6"
      style={{
        background: 'rgba(15,15,15,0.96)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        height: '80px',
      }}
    >
      {/* Logo */}
      <div style={{ width: 32, height: 32, flexShrink: 0 }}>
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'block' }}
          aria-label="logo"
          role="img"
        >
          <rect x="2" y="9" width="28" height="16" rx="8" fill="#5bff8a" />
          {/* D-pad */}
          <rect x="8" y="15.5" width="6" height="2" rx="1" fill="#0f0f0f" />
          <rect x="10" y="13.5" width="2" height="6" rx="1" fill="#0f0f0f" />
          {/* botões */}
          <circle cx="21" cy="14.5" r="1.6" fill="#0f0f0f" />
          <circle cx="24.5" cy="17.5" r="1.6" fill="#0f0f0f" />
        </svg>
      </div>

      {/* Add button */}
      <button
        onClick={onAddGame}
        style={{
          background: '#ffffff',
          border: '1px solid #ffffff',
          borderRadius: 24,
          width: 36,
          height: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
          padding: 0,
        }}
        aria-label="Adicionar jogo"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'block' }}
          aria-hidden="true"
        >
          <path
            d="M8 2.5V13.5M2.5 8H13.5"
            stroke="#0f0f0f"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </header>
  )
}
