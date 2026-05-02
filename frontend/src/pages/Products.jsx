import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/common/Toast'
import productService from '../services/productService'
import categoryService from '../services/categoryService'
import Pagination from '../components/common/Pagination'
import Modal from '../components/common/Modal'
import ConfirmModal from '../components/common/ConfirmModal'

const emptyForm = {
  name: '',
  description: '',
  price: '',
  stock: '',
  minStock: 5,
  categoryId: '',
  isActive: true,
}

function Products() {
  const { isAdmin } = useAuth()
  const toast = useToast()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState('name')
  const [sortDir, setSortDir] = useState('asc')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState(null)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const data = await productService.getAll({
        page,
        pageSize: 10,
        search: search || undefined,
        categoryId: categoryFilter || undefined,
        lowStock: lowStockOnly || undefined,
        sortBy,
        sortDir,
      })
      setProducts(data.items)
      setTotalPages(data.totalPages)
    } catch {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [page, search, categoryFilter, lowStockOnly, sortBy, sortDir])

  useEffect(() => { fetchProducts() }, [fetchProducts])
  useEffect(() => {
    categoryService.getAll().then(setCategories).catch(() => {})
  }, [])

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortDir('asc')
    }
    setPage(1)
  }

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <span style={{ opacity: 0.3 }}>↕</span>
    return <span>{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  const validate = () => {
    const errors = {}
    if (!formData.name.trim()) errors.name = 'Name is required'
    if (formData.name.length > 150) errors.name = 'Max 150 characters'
    if (!formData.price || formData.price <= 0) errors.price = 'Price must be greater than 0'
    if (formData.stock === '' || formData.stock < 0) errors.stock = 'Stock cannot be negative'
    if (!formData.categoryId) errors.categoryId = 'Category is required'
    return errors
  }

  const handleOpenCreate = () => {
    setEditingProduct(null)
    setFormData(emptyForm)
    setFormErrors({})
    setModalOpen(true)
  }

  const handleOpenEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      minStock: product.minStock,
      categoryId: product.categoryId,
      isActive: product.isActive,
    })
    setFormErrors({})
    setModalOpen(true)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setFormErrors(prev => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errors = validate()
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return }

    setSaving(true)
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        minStock: parseInt(formData.minStock),
        categoryId: parseInt(formData.categoryId),
      }

      if (editingProduct) {
        await productService.update(editingProduct.id, payload)
        toast.success('Product updated successfully')
      } else {
        await productService.create(payload)
        toast.success('Product created successfully')
      }

      setModalOpen(false)
      fetchProducts()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteClick = (product) => {
    setProductToDelete(product)
    setConfirmOpen(true)
  }

  const handleDeleteConfirm = async () => {
    try {
      await productService.delete(productToDelete.id)
      toast.success('Product deleted successfully')
      fetchProducts()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product')
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Products</h1>
        {isAdmin && (
          <button className="btn btn-primary" onClick={handleOpenCreate}>
            + New Product
          </button>
        )}
      </div>

      {/* Filtros */}
      <div className="filters">
        <input
          type="text"
          placeholder="🔍 Search products..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="filter-input"
        />
        <select
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}
          className="filter-select"
        >
          <option value="">All Categories</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(e) => { setLowStockOnly(e.target.checked); setPage(1) }}
          />
          Low Stock Only
        </label>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-screen"><div className="spinner"></div></div>
        ) : products.length === 0 ? (
          <p className="empty-state">No products found</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th className="sortable" onClick={() => handleSort('name')}>
                  Name <SortIcon field="name" />
                </th>
                <th>Category</th>
                <th className="sortable" onClick={() => handleSort('price')}>
                  Price <SortIcon field="price" />
                </th>
                <th className="sortable" onClick={() => handleSort('stock')}>
                  Stock <SortIcon field="stock" />
                </th>
                <th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{p.name}</div>
                    {p.description && (
                      <small className="text-muted">{p.description}</small>
                    )}
                  </td>
                  <td>{p.categoryName}</td>
                  <td>${p.price.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${p.isLowStock ? 'badge-warning' : 'badge-success'}`}>
                      {p.stock}
                      {p.isLowStock && ' ⚠️'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${p.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {p.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleOpenEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteClick(p)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Modal crear/editar */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'New Product'}
      >
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Name *</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Product name"
            />
            {formErrors.name && <span className="form-error">{formErrors.name}</span>}
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Optional description"
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price *</label>
              <input
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                value={formData.price}
                onChange={handleChange}
                placeholder="0.00"
              />
              {formErrors.price && <span className="form-error">{formErrors.price}</span>}
            </div>
            <div className="form-group">
              <label>Stock *</label>
              <input
                name="stock"
                type="number"
                min="0"
                value={formData.stock}
                onChange={handleChange}
                placeholder="0"
              />
              {formErrors.stock && <span className="form-error">{formErrors.stock}</span>}
            </div>
            <div className="form-group">
              <label>Min Stock</label>
              <input
                name="minStock"
                type="number"
                min="0"
                value={formData.minStock}
                onChange={handleChange}
                placeholder="5"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Category *</label>
            <select name="categoryId" value={formData.categoryId} onChange={handleChange}>
              <option value="">Select category...</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {formErrors.categoryId && <span className="form-error">{formErrors.categoryId}</span>}
          </div>

          {editingProduct && (
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  name="isActive"
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={handleChange}
                />
                Active
              </label>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingProduct ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal confirmación eliminar */}
      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Product"
        message={`Are you sure you want to delete "${productToDelete?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  )
}

export default Products