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
        <img
          src="https://www.figma.com/api/mcp/asset/bc421453-a767-4ac8-857f-c216300d3893"
          alt="logo"
          style={{ width: '100%', height: '100%', display: 'block' }}
        />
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
        <img
          src="https://www.figma.com/api/mcp/asset/d138bef2-7314-4b8b-a42c-0174ded6e704"
          alt="+"
          style={{ width: 16, height: 16, display: 'block' }}
        />
      </button>
    </header>
  )
}
