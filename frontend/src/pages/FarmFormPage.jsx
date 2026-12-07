import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'
import LocationPicker from '../components/LocationPicker.jsx'
import { ErrorBox, Spinner } from '../components/ui.jsx'

const TEXTURES = ['sand', 'loamy sand', 'sandy loam', 'loam', 'silt loam', 'silt', 'sandy clay loam',
  'clay loam', 'silty clay loam', 'sandy clay', 'silty clay', 'clay']

const EMPTY = {
  name: '', owner_name: '', latitude: '', longitude: '', hectares: '', crop: 'maize', maturity_class: 'medium',
  planting_date: '', irrigated: false, soil_ph: '', soil_texture: '', organic_carbon_pct: '', nitrogen_kg_ha: '', notes: '',
}

const num = (v) => (v === '' || v === null ? null : Number(v))

export default function FarmFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [geoMsg, setGeoMsg] = useState(null)

  useEffect(() => {
    if (!id) return
    api.getFarm(id)
      .then((f) => setForm(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, f[k] ?? EMPTY[k]]))))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const pick = (lat, lng) => setForm((f) => ({ ...f, latitude: lat.toFixed(5), longitude: lng.toFixed(5) }))

  const useMyLocation = () => {
    if (!navigator.geolocation) return setGeoMsg('Location is not available in this browser.')
    setGeoMsg('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      (p) => { pick(p.coords.latitude, p.coords.longitude); setGeoMsg(null) },
      () => setGeoMsg('Could not get your location. Click the map instead.'),
      { timeout: 10000 },
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    if (form.latitude === '' || form.longitude === '') return setError('Pick the farm location on the map.')
    const payload = {
      ...form,
      owner_name: form.owner_name || null,
      notes: form.notes || null,
      soil_texture: form.soil_texture || null,
      latitude: num(form.latitude),
      longitude: num(form.longitude),
      hectares: num(form.hectares),
      soil_ph: num(form.soil_ph),
      organic_carbon_pct: num(form.organic_carbon_pct),
      nitrogen_kg_ha: num(form.nitrogen_kg_ha),
    }
    setSaving(true)
    try {
      const saved = id ? await api.updateFarm(id, payload) : await api.createFarm(payload)
      navigate(`/app/farms/${saved.id}`)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  if (loading) return <Spinner />
  const lat = form.latitude === '' ? NaN : Number(form.latitude)
  const lng = form.longitude === '' ? NaN : Number(form.longitude)

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-leaf-900">{id ? 'Edit farm' : 'Add a farm'}</h1>
        <p className="text-sm text-stone-600">Only the first section is required. Soil test results make the estimates more accurate.</p>
      </div>

      <section className="card space-y-4">
        <h2 className="font-semibold">1. Farm details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Farm name *</label>
            <input id="name" className="input" required maxLength={120} value={form.name} onChange={set('name')} placeholder="e.g. Oyo North Plot" />
          </div>
          <div>
            <label className="label" htmlFor="owner">Owner / manager</label>
            <input id="owner" className="input" maxLength={120} value={form.owner_name} onChange={set('owner_name')} />
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="label mb-0">Location * — click the map to pin your farm</span>
            <button type="button" onClick={useMyLocation} className="text-sm font-medium text-leaf-600 hover:underline">Use my location</button>
          </div>
          <LocationPicker lat={lat} lng={lng} onPick={pick} />
          {geoMsg && <p className="mt-1 text-xs text-stone-500">{geoMsg}</p>}
          <div className="mt-3 grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="lat">Latitude</label>
              <input id="lat" className="input" type="number" step="any" min={-90} max={90} required value={form.latitude} onChange={set('latitude')} />
            </div>
            <div>
              <label className="label" htmlFor="lng">Longitude</label>
              <input id="lng" className="input" type="number" step="any" min={-180} max={180} required value={form.longitude} onChange={set('longitude')} />
            </div>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="ha">Size (hectares) *</label>
            <input id="ha" className="input" type="number" step="any" min="0.01" required value={form.hectares} onChange={set('hectares')} />
          </div>
          <div>
            <label className="label" htmlFor="crop">Crop</label>
            <select id="crop" className="input" value={form.crop} onChange={set('crop')}>
              <option value="maize">Maize</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="maturity">Variety maturity</label>
            <select id="maturity" className="input" value={form.maturity_class} onChange={set('maturity_class')}>
              <option value="early">Early (~90 days)</option>
              <option value="medium">Medium (~110 days)</option>
              <option value="late">Late (~125 days)</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="pd">Planting date (planned or actual) *</label>
            <input id="pd" className="input" type="date" required value={form.planting_date} onChange={set('planting_date')} />
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-leaf-600" checked={form.irrigated} onChange={set('irrigated')} />
            Farm is irrigated
          </label>
        </div>
      </section>

      <section className="card space-y-4">
        <div>
          <h2 className="font-semibold">2. Soil test (optional)</h2>
          <p className="text-xs text-stone-500">Leave blank if unknown — we will use typical values and lower the confidence.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="ph">Soil pH</label>
            <input id="ph" className="input" type="number" step="0.1" min="3" max="10" value={form.soil_ph} onChange={set('soil_ph')} placeholder="e.g. 6.2" />
          </div>
          <div>
            <label className="label" htmlFor="tex">Soil texture</label>
            <select id="tex" className="input" value={form.soil_texture} onChange={set('soil_texture')}>
              <option value="">Unknown</option>
              {TEXTURES.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="oc">Organic carbon (%)</label>
            <input id="oc" className="input" type="number" step="0.1" min="0" max="20" value={form.organic_carbon_pct} onChange={set('organic_carbon_pct')} placeholder="e.g. 1.2" />
          </div>
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold">3. Management (optional)</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="n">Planned nitrogen (kg N/ha)</label>
            <input id="n" className="input" type="number" step="1" min="0" max="400" value={form.nitrogen_kg_ha} onChange={set('nitrogen_kg_ha')} placeholder="e.g. 90" />
            <p className="mt-1 text-xs text-stone-500">A 50 kg bag of NPK 15-15-15 gives 7.5 kg N; urea (46%) gives 23 kg N.</p>
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="notes">Notes</label>
            <textarea id="notes" className="input" rows={3} maxLength={2000} value={form.notes} onChange={set('notes')} />
          </div>
        </div>
      </section>

      {error && <ErrorBox message={error} />}
      <div className="flex gap-3">
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : id ? 'Save changes' : 'Create farm & analyse'}</button>
        <button type="button" className="btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
      </div>
    </form>
  )
}
