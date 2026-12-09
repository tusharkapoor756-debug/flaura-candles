export default function GlobalLoading() {
  return (
    <div style={{ background: '#080705', minHeight: '100vh', padding: '40px 24px', color: '#F5EBDD' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div className="flaura-skeleton-shimmer" style={{ width: '180px', height: '14px', borderRadius: '4px', marginBottom: '16px' }} />
        <div className="flaura-skeleton-shimmer" style={{ width: '320px', maxWidth: '80%', height: '36px', borderRadius: '6px', marginBottom: '32px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          {[0, 1, 2, 3].map(i => (
            <div key={i} style={{ background: '#120F0C', border: '1px solid rgba(201, 164, 106, 0.15)', borderRadius: '12px', padding: '16px' }}>
              <div className="flaura-skeleton-shimmer" style={{ width: '100%', aspectRatio: '1/1', borderRadius: '8px', marginBottom: '14px' }} />
              <div className="flaura-skeleton-shimmer" style={{ width: '75%', height: '16px', borderRadius: '4px', marginBottom: '8px' }} />
              <div className="flaura-skeleton-shimmer" style={{ width: '40%', height: '14px', borderRadius: '4px' }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
