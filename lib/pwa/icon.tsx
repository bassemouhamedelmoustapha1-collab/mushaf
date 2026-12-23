/** Brand mark for the PWA icons: forest tile, mint leaf, green stroke. Same shape as app/icon.svg. */
export function PwaIcon({ size }: { size: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        background: "#08482d",
        borderRadius: size * 0.22,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 512 512">
        <path d="M136 376 C136 236 214 150 376 136 C376 276 298 362 136 376 Z" fill="#dae7c7" />
        <path d="M136 376 L282 230" stroke="#08482d" strokeWidth="18" strokeLinecap="round" />
      </svg>
    </div>
  );
}
