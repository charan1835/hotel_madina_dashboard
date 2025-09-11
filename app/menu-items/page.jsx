'use client'

import { useEffect, useMemo, useState } from 'react'
import { getCategories, getMenuItems, createMenuItem, deleteMenuItem } from '../../lib/api'
import { Loader2, Plus, Trash2, Filter } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MenuItemsPage() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([])
  const [description, setDescription] = useState('')
  const [filterSlug, setFilterSlug] = useState('')

  const fetchAll = async (slug) => {
    try {
      setLoading(true)
      const [cats, menu] = await Promise.all([
        getCategories(),
        getMenuItems(slug || undefined),
      ])
      setCategories(cats)
      setItems(menu)
    } catch (e) {
      console.error(e)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll(filterSlug) }, [filterSlug])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!name || !price) return toast.error('Name and price are required')
    try {
      setCreating(true)
      const created = await createMenuItem({ name, price: parseFloat(price), description, categoryIds: selectedCategoryIds })
      await fetchAll(filterSlug)
      setName('')
      setPrice('')
      setDescription('')
      setSelectedCategoryIds([])
      toast.success('Menu item created')
    } catch (e) {
      console.error(e)
      toast.error('Failed to create item')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteMenuItem(id)
      await fetchAll(filterSlug)
      toast.success('Menu item deleted')
    } catch (e) {
      console.error(e)
      toast.error('Failed to delete item')
    }
  }

  const categorySlugOptions = useMemo(() => [{ value: '', label: 'All' }, ...categories.map(c => ({ value: c.slug, label: c.name }))], [categories])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-800 font-medium">Loading menu items...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menu Items</h1>
          <p className="text-gray-600 mt-1">Create and manage menu items.</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-600" />
          <select
            value={filterSlug}
            onChange={(e) => setFilterSlug(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 bg-white"
          >
            {categorySlugOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-lg shadow-sm p-4 md:p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 md:gap-4">
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900"
          />
          <input
            type="number"
            step="0.01"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900"
          />
          <select
            multiple
            value={selectedCategoryIds}
            onChange={(e) => setSelectedCategoryIds(Array.from(e.target.selectedOptions).map(o => o.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 h-10 md:h-auto"
          >
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Categories</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3 w-24">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id} className="border-t border-gray-100">
                <td className="px-4 py-3 text-gray-900">{item.name}</td>
                <td className="px-4 py-3 text-gray-700">{Number(item.price).toFixed(2)}</td>
                <td className="px-4 py-3 text-gray-700">{item.category?.map?.(c => c.name).join(', ') || '—'}</td>
                <td className="px-4 py-3 text-gray-700">{item.description || '—'}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-sm bg-red-50 text-red-700 rounded hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-600">No menu items found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}


