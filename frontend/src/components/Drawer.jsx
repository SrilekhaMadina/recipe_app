import React from 'react'

export default function Drawer({ open, onClose, recipe }) {
  if (!open || !recipe) return null
  const n = recipe.nutrients || {}
  return (
    <div className="overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>{recipe.title}</h2>
          <p className="muted">{recipe.cuisine ?? '—'}</p>
        </header>

        <section>
          <div className="kv"><div className="k">Description</div><div className="v">{recipe.description ?? '—'}</div></div>
          <div className="kv">
            <div className="k">Total Time</div>
            <div className="v">{recipe.total_time ?? '—'} mins
              <details>
                <summary>Show breakdown</summary>
                <div>Prep: {recipe.prep_time ?? '—'} mins</div>
                <div>Cook: {recipe.cook_time ?? '—'} mins</div>
              </details>
            </div>
          </div>
          <div className="kv"><div className="k">Serves</div><div className="v">{recipe.serves ?? '—'}</div></div>
        </section>

        <section className="nutrition">
          <h3>Nutrition</h3>
          <table>
            <thead><tr><th>Nutrient</th><th>Value</th></tr></thead>
            <tbody>
              {['calories','carbohydrateContent','cholesterolContent','fiberContent','proteinContent','saturatedFatContent','sodiumContent','sugarContent','fatContent'].map(k => (
                <tr key={k}><td>{k}</td><td>{n[k] ?? '—'}</td></tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="close"><button onClick={onClose}>Close</button></div>
      </div>
    </div>
  )
}
