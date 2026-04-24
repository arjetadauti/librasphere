import React from "react";
import "./SkeletonCard.css";

export function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-cover shimmer" />
      <div className="skeleton-info">
        <div className="skeleton-line shimmer" style={{ width: "85%" }} />
        <div className="skeleton-line shimmer" style={{ width: "60%" }} />
        <div className="skeleton-line shimmer" style={{ width: "40%" }} />
      </div>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="skeleton-row">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="skeleton-row-card">
          <div className="skeleton-row-cover shimmer" />
          <div className="skeleton-row-btn shimmer" />
        </div>
      ))}
    </div>
  );
}
