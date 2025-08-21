import React, { useEffect, useState, useMemo } from 'react'
import { fetchRecipes, searchRecipes } from './api'
import DataTable from './components/DataTable'
import Drawer from './components/Drawer'

export default function App() {
  const [rows, setRows] = useState([])
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(15)
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState({ title: '', cuisine: '', rating: '', total_time: '', calories: '' })
  const [selected, setSelected] = useState(null)

  const hasFilters = useMemo(() => Object.values(filters).some(v => v && v.trim()), [filters])

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        if (hasFilters) {
          const res = await searchRecipes({ ...filters, page, limit })
          if (!mounted) return
          setRows(res.data)
          setTotal(res.total)
        } else {
          const res = await fetchRecipes(page, limit)
          if (!mounted) return
          setRows(res.data)
          setTotal(res.total)
        }
      } catch (e) {
        console.error(e)
        if (!mounted) return
        setRows([])
        setTotal(0)
      }
    }
    load()
    return () => { mounted = false }
  }, [page, limit, filters, hasFilters])

  return (
    <main className="container">
      <h1>Recipe Explorer</h1>
      <DataTable
        rows={rows}
        page={page}
        limit={limit}
        total={total}
        filters={filters}
        onFilters={(f) => { setFilters(f); setPage(1); }}
        onRowClick={r => setSelected(r)}
        onPageChange={setPage}
        onLimitChange={(l) => { setLimit(l); setPage(1); }}
      />
      <Drawer recipe={selected} open={!!selected} onClose={() => setSelected(null)} />
    </main>
  )
}
