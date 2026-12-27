import { Link, useLocation } from 'react-router-dom'
import { useSeo } from '../seo.js'

export default function NotFoundPage() {
  const { pathname } = useLocation()
  useSeo({ title: 'Page not found', path: pathname, noindex: true })
  return (
    <div className="container-page py-24 text-center">
      <p className="eyebrow text-leaf-600">404</p>
      <h1 className="mt-2 text-3xl font-bold text-forest-900">This field is empty</h1>
      <p className="mt-2 text-stone-600">We couldn't find that page.</p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  )
}
