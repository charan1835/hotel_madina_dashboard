'use client'

import { useEffect, useState } from 'react'
import { getCategories, createCategory, deleteCategory } from '../../lib/api'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  

  const fetchData = async () => {
    try {
      setLoading(true)
      const data = await getCategories()
      setCategories(data)
    } catch (e) {
      console.error(e)
      toast.error('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!name || !slug) return toast.error('Name and slug are required')
    try {
      setCreating(true)
      const created = await createCategory(name, slug)
      // Ensure UI reflects the server truth
      await fetchData()
      setName('')
      setSlug('')
      
      toast.success('Category created')
    } catch (e) {
      console.error(e)
      const message = typeof e?.message === 'string' ? e.message : 'Failed to create category'
      toast.error(message)
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteCategory(id)
      setCategories(prev => prev.filter(c => c.id !== id))
      toast.success('Category deleted')
    } catch (e) {
      console.error(e)
      toast.error('Failed to delete category')
    }
  }

  const handleSetIcon = async (categoryId) => {
    const url = window.prompt('Paste image URL to set as icon:')
    if (!url) return
    try {
      const asset = await createAssetFromUrl(url.trim())
      if (!asset?.id) throw new Error('Failed to create asset from URL')
      await updateCategoryIcon(categoryId, asset.id)
      await fetchData()
      toast.success('Icon updated')
    } catch (e) {
      console.error(e)
      const message = typeof e?.message === 'string' ? e.message : 'Failed to set icon'
      toast.error(message)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-800 font-medium">Loading categories...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-600 mt-1">Manage menu categories for your app.</p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-lg shadow-sm p-4 md:p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900"
          />
          <input
            type="text"
            placeholder="Slug (unique)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-60"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Create
          </button>
        </div>
      </form>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-700">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Icon</th>
              <th className="px-4 py-3 w-24">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(cat => (
              <tr key={cat.id} className="border-t border-gray-100">
                <td className="px-4 py-3 text-gray-900">{cat.name}</td>
                <td className="px-4 py-3 text-gray-700">{cat.slug}</td>
                <td className="px-4 py-3">
                  {cat.icon?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cat.icon.url} alt={cat.name} className="w-8 h-8 object-contain" />
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-sm bg-red-50 text-red-700 rounded hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-600">No categories found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}


