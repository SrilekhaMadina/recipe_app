import React from 'react'
export default function RatingStars({ value }) {
  const v = Number(value) || 0
  const full = Math.floor(v)
  const half = v - full >= 0.5
  return (
    <div className="stars" aria-label={`Rating ${v}`}>
      {Array.from({ length: 5 }).map((_, i) => {
        if (i < full) return <span key={i}>★</span>
        if (i === full && half) return <span key={i}>☆</span>
        return <span key={i}>✩</span>
      })}
    </div>
  )
}
