export function FormSkeleton() {
  return (
    <div className="skeleton-form" aria-hidden>
      <div className="skeleton-line skeleton-lg" />
      <div className="skeleton-grid">
        <div className="skeleton-line" />
        <div className="skeleton-line" />
      </div>
      <div className="skeleton-photos" />
      <div className="skeleton-line skeleton-area" />
    </div>
  );
}
