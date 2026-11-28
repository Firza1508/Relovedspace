type Variant = "home" | "detail" | "profile" | "notifications";

export default function LoadingSkeleton({ variant }: { variant: Variant }) {
  if (variant === "home") {
    return (
      <>
        <div className="skeleton-hero"><div className="wrap"><div className="skeleton skeleton-title" /><div className="skeleton skeleton-copy" /><div className="skeleton skeleton-search" /></div></div>
        <div className="wrap page"><div className="skeleton-chips">{Array.from({ length: 5 }, (_, i) => <span className="skeleton skeleton-chip" key={i} />)}</div><div className="skeleton-grid">{Array.from({ length: 8 }, (_, i) => <div className="skeleton-card" key={i}><div className="skeleton skeleton-photo" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line short" /></div>)}</div></div>
      </>
    );
  }

  if (variant === "detail") {
    return <div className="wrap page" aria-busy="true"><div className="skeleton skeleton-back" /><div className="detail"><div className="skeleton skeleton-square" /><div className="skeleton-stack"><div className="skeleton skeleton-line short" /><div className="skeleton skeleton-title" /><div className="skeleton skeleton-line short" /><div className="skeleton skeleton-copy" /><div className="skeleton skeleton-copy" /><div className="skeleton skeleton-button" /></div></div></div>;
  }

  if (variant === "profile") {
    return <div className="wrap page" aria-busy="true"><div className="narrow"><div className="skeleton skeleton-profile" /><div className="skeleton skeleton-form" /></div><div className="skeleton skeleton-heading" /><div className="skeleton-grid">{Array.from({ length: 4 }, (_, i) => <div className="skeleton-card" key={i}><div className="skeleton skeleton-photo" /><div className="skeleton skeleton-line" /></div>)}</div></div>;
  }

  return <div className="wrap page" aria-busy="true"><div className="narrow"><div className="skeleton skeleton-heading" />{Array.from({ length: 5 }, (_, i) => <div className="skeleton skeleton-notification" key={i} />)}</div></div>;
}
