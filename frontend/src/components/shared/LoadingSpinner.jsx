const SPINNER_STYLE = `
  @keyframes sudsly-spin {
    to { transform: rotate(360deg); }
  }
  .sudsly-spinner {
    animation: sudsly-spin 0.7s linear infinite;
  }
`;

export default function LoadingSpinner({ fullScreen = true, size = 32, color = "#2563eb" }) {
  return (
    <>
      <style>{SPINNER_STYLE}</style>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...(fullScreen ? { minHeight: "100dvh" } : { padding: 48 }),
      }}>
        <div
          className="sudsly-spinner"
          style={{
            width: size,
            height: size,
            borderRadius: "50%",
            border: `3px solid #1e1e1e`,
            borderTopColor: color,
            flexShrink: 0,
          }}
        />
      </div>
    </>
  );
}
