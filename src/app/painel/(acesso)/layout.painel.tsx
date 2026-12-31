export default function AccessLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="rv-painel-access">
      <div className="rv-painel-access__photo">
        <img src="/img/gallery/reception-neon.webp" alt="" />
      </div>
      <main className="rv-painel-access__main">
        <div>{children}</div>
      </main>
    </div>
  );
}
