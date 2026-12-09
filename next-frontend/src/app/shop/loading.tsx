export default function ShopLoading() {
  return (
    <div style={{ background: '#080705', minHeight: '100vh', padding: '48px 24px', color: '#F5EBDD' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div className="flaura-skeleton-shimmer" style={{ width: '240px', height: '32px', borderRadius: '6px', margin: '0 auto 12px' }} />
        <div className="flaura-skeleton-shimmer" style={{ width: '360px', maxWidth: '85%', height: '14px', borderRadius: '4px', margin: '0 auto 32px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '18px' }}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
            <div key={i} style={{ background: '#120F0C', border: '1px solid rgba(201, 164, 106, 0.15)', borderRadius: '12px', padding: '12px' }}>
              <div className="flaura-skeleton-shimmer" style={{ width: '100%', aspectRatio: '1/1', borderRadius: '8px', marginBottom: '12px' }} />
              <div className="flaura-skeleton-shimmer" style={{ width: '50%', height: '10px', borderRadius: '4px', marginBottom: '8px' }} />
              <div className="flaura-skeleton-shimmer" style={{ width: '80%', height: '16px', borderRadius: '4px', marginBottom: '10px' }} />
              <div className="flaura-skeleton-shimmer" style={{ width: '35%', height: '16px', borderRadius: '4px' }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
