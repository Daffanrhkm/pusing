import React, { useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

function statusClass(status){
  if (!status) return 'default'
  const s = status.toLowerCase()
  if (s.includes('apply') || s.includes('applied')) return 'applied'
  if (s.includes('interview')) return 'interview'
  if (s.includes('offer')) return 'offer'
  if (s.includes('reject') || s.includes('rejected')) return 'rejected'
  return 'default'
}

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
      <div className="header">
        <div>
          <h1>Pusing — Job Tracker</h1>
          <div className="meta">Simpan & lacak lamaran kerja Anda dengan cepat</div>
        </div>
        <div className="meta">Local demo • branch scaffold/job-tracker</div>
      </div>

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
            <input placeholder="Applied / Interview / Offer / Rejected" value={form.status} onChange={e=>setForm({...form, status: e.target.value})} />
          </label>

          <label>Platform
            <input value={form.platform} onChange={e=>setForm({...form, platform: e.target.value})} />
          </label>

          <label>Link
            <input value={form.job_link} onChange={e=>setForm({...form, job_link: e.target.value})} />
          </label>

          <div style={{display:'flex',gap:8,marginTop:8}}>
            <button className="primary" type="submit">Tambah</button>
            <button type="button" className="ghost" onClick={()=>setForm({ company: '', position: '', date_applied: '', status: '', platform: '', job_link: '' })}>Reset</button>
          </div>

        </form>

        <div className="card">
          <h2>Daftar Lamaran</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Perusahaan</th><th>Posisi</th><th>Tanggal</th><th>Status</th><th>Platform</th><th>Link</th><th></th></tr>
              </thead>
              <tbody>
                {apps.map(a => (
                  <tr key={a.id}>
                    <td style={{fontWeight:600}}>{a.company}</td>
                    <td>{a.position}</td>
                    <td>{a.date_applied || '-'}</td>
                    <td><span className={`badge ${statusClass(a.status)}`}>{a.status || '—'}</span></td>
                    <td>{a.platform || '-'}</td>
                    <td>{a.job_link ? <a className="link" href={a.job_link} target="_blank" rel="noreferrer">Open</a> : '-'}</td>
                    <td>
                      <div className="actions">
                        <button className="btn-icon" title="Hapus" onClick={()=>handleDelete(a.id)}>
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="footer">Tip: gunakan status seperti "Applied", "Interview", atau "Offer" untuk badge otomatis</div>
        </div>
      </div>
    </div>
  )
}

export default App
