export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-sunrise-gradient">
      <div className="text-center">
        {/* Animated balloon */}
        <svg
          viewBox="0 0 200 260"
          className="w-24 h-32 mx-auto text-sunrise-500 animate-pulse"
          fill="currentColor"
        >
          <ellipse cx="100" cy="90" rx="80" ry="90" />
          <path d="M50 175 L60 185 L100 220 L140 185 L150 175" fill="none" stroke="currentColor" strokeWidth="4" />
          <rect x="70" y="220" width="60" height="35" rx="4" />
        </svg>
        <p className="mt-4 text-earth-600 animate-pulse">Loading...</p>
      </div>
    </div>
  );
}
