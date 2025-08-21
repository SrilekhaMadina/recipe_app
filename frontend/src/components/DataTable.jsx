import React from 'react'
import RatingStars from './RatingStars'

export default function DataTable({
  rows,
  onRowClick,
  page,
  limit,
  total,
  onPageChange,
  onLimitChange,
  filters,
  onFilters,
}) {
  const pages = Math.max(1, Math.ceil(total / limit))

  return (
    <div className='card'>
      <div className='filterRow'>
        <input
          placeholder='Title contains'
          value={filters.title}
          onChange={e => onFilters({...filters, title: e.target.value})}
        />
        <input
          placeholder='Cuisine equals'
          value={filters.cuisine}
          onChange={e => onFilters({...filters, cuisine: e.target.value})}
        />
        <input
          placeholder='Rating e.g. >=4.5'
          value={filters.rating}
          onChange={e => onFilters({...filters, rating: e.target.value})}
        />
        <input
          placeholder='Total time e.g. <=60'
          value={filters.total_time}
          onChange={e => onFilters({...filters, total_time: e.target.value})}
        />
        <input
          placeholder='Calories e.g. <=400'
          value={filters.calories}
          onChange={e => onFilters({...filters, calories: e.target.value})}
        />
      </div>

      <div className='tableWrap'>
        <table className='table'>
          <thead>
            <tr>
              <th>Title</th>
              <th>Cuisine</th>
              <th>Rating</th>
              <th>Total Time</th>
              <th>Serves</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan='5' className='empty'>
                  No results. Try adjusting filters.
                </td>
              </tr>
            ) : (
              rows.map(r => (
                <tr key={r.id} className='row' onClick={() => onRowClick(r)}>
                  <td className='truncate' title={r.title}>
                    {r.title}
                  </td>
                  <td>{r.cuisine ?? '—'}</td>
                  <td>
                    <RatingStars value={r.rating} />
                  </td>
                  <td>{r.total_time ?? '—'} mins</td>
                  <td>{r.serves ?? '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className='pager'>
        <div>
          Rows per page:
          <select
            value={limit}
            onChange={e => onLimitChange(Number(e.target.value))}
          >
            {[15, 20, 25, 30, 40, 50].map(n => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div>
          <button
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
          >
            Prev
          </button>
          <span>
            {page} / {pages}
          </span>
          <button
            disabled={page >= pages}
            onClick={() => onPageChange(Math.min(pages, page + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
