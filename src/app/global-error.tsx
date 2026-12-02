"use client";

// Root layout өөрөө алдаа гаргасан үед. Өөрийн <html>, <body>-тэй тул токен ашиглаж чадахгүй.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="mn">
      <body
        style={{
          margin: 0,
          padding: "48px 16px",
          fontFamily: "system-ui, sans-serif",
          background: "#F2F6F5",
          color: "#0D3446",
        }}
      >
        <h1 style={{ fontSize: 31, margin: 0 }}>Алдаа гарлаа</h1>
        <p style={{ fontSize: 20, maxWidth: "70ch" }}>Сайтыг ачаалж чадсангүй. Дахин оролдоно уу.</p>
        <button
          type="button"
          onClick={() => retry()}
          style={{
            marginTop: 24,
            padding: "12px 24px",
            borderRadius: 10,
            border: 0,
            background: "#1F7A80",
            color: "#fff",
            fontSize: 16,
            cursor: "pointer",
          }}
        >
          Дахин оролдох
        </button>
      </body>
    </html>
  );
}
