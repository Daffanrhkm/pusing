import React, { useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

function App() {
  const [apps, setApps] = useState([])
  const [form, setForm] = useState({ company: '', position: '', date_applied: '', status: '', platform: '', job_link: '' })

  useEffect(() => { fetchList() }, [])

  async function fetchList() {
    const res = await fetch(`${API}/api/applications`)
    const data = await res.json()
    setApps(data)
  }

  async function handleAdd(e) {
    e.preventDefault()
    const res = await fetch(`${API}/api/applications`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    if (res.ok) {
      setForm({ company: '', position: '', date_applied: '', status: '', platform: '', job_link: '' })
      fetchList()
    } else {
      alert('Gagal menambahkan')
    }
  }

  async function handleDelete(id) {
    if (!confirm('Hapus lamaran?')) return
    const res = await fetch(`${API}/api/applications/${id}`, { method: 'DELETE' })
    if (res.status === 204) fetchList()
    else alert('Gagal menghapus')
  }

  return (
    <div className="container">
      <h1>Pusing — Job Tracker</h1>
      <div className="two-col">
        <form onSubmit={handleAdd} className="card">
          <h2>Tambah Lamaran</h2>
          <label>Perusahaan
            <input value={form.company} onChange={e=>setForm({...form, company: e.target.value})} required />
          </label>
          <label>Posisi
            <input value={form.position} onChange={e=>setForm({...form, position: e.target.value})} required />
          </label>
          <label>Tanggal
            <input type="date" value={form.date_applied} onChange={e=>setForm({...form, date_applied: e.target.value})} />
          </label>
          <label>Status
            <input value={form.status} onChange={e=>setForm({...form, status: e.target.value})} />
          </label>
          <label>Platform
            <input value={form.platform} onChange={e=>setForm({...form, platform: e.target.value})} />
          </label>
          <label>Link
            <input value={form.job_link} onChange={e=>setForm({...form, job_link: e.target.value})} />
          </label>
          <button type="submit">Tambah</button>
        </form>

        <div className="card">
          <h2>Daftar Lamaran</h2>
          <table>
            <thead>
              <tr><th>Perusahaan</th><th>Posisi</th><th>Tanggal</th><th>Status</th><th>Platform</th><th>Link</th><th></th></tr>
            </thead>
            <tbody>
              {apps.map(a => (
                <tr key={a.id}>
                  <td>{a.company}</td>
                  <td>{a.position}</td>
                  <td>{a.date_applied || '-'}</td>
                  <td>{a.status || '-'}</td>
                  <td>{a.platform || '-'}</td>
                  <td>{a.job_link ? <a href={a.job_link} target="_blank" rel="noreferrer">link</a> : '-'}</td>
                  <td><button onClick={()=>handleDelete(a.id)}>Hapus</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default App
