export default function ProductDetailLoading() {
  return (
    <div style={{ background: '#080705', minHeight: '100vh', padding: '48px 24px', color: '#F5EBDD' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '36px' }}>
        <div className="flaura-skeleton-shimmer" style={{ width: '100%', aspectRatio: '1/1', borderRadius: '12px' }} />
        <div>
          <div className="flaura-skeleton-shimmer" style={{ width: '140px', height: '20px', borderRadius: '12px', marginBottom: '16px' }} />
          <div className="flaura-skeleton-shimmer" style={{ width: '80%', height: '36px', borderRadius: '6px', marginBottom: '16px' }} />
          <div className="flaura-skeleton-shimmer" style={{ width: '120px', height: '28px', borderRadius: '6px', marginBottom: '24px' }} />
          <div className="flaura-skeleton-shimmer" style={{ width: '100%', height: '48px', borderRadius: '6px', marginBottom: '16px' }} />
          <div className="flaura-skeleton-shimmer" style={{ width: '100%', height: '48px', borderRadius: '6px', marginBottom: '24px' }} />
          <div className="flaura-skeleton-shimmer" style={{ width: '100%', height: '50px', borderRadius: '6px' }} />
        </div>
      </div>
    </div>
  );
}
