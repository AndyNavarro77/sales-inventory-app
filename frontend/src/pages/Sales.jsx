import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/common/Toast'
import saleService from '../services/saleService'
import productService from '../services/productService'
import Pagination from '../components/common/Pagination'
import Modal from '../components/common/Modal'
import ConfirmModal from '../components/common/ConfirmModal'

function Sales() {
  const { isAdmin } = useAuth()
  const toast = useToast()

  const [sales, setSales] = useState([])
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)

  const [modalOpen, setModalOpen] = useState(false)
  const [products, setProducts] = useState([])
  const [saleItems, setSaleItems] = useState([{ productId: '', quantity: 1 }])
  const [notes, setNotes] = useState('')
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const [detailModal, setDetailModal] = useState(false)
  const [selectedSale, setSelectedSale] = useState(null)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saleToCancel, setSaleToCancel] = useState(null)

  const fetchSales = useCallback(async () => {
    setLoading(true)
    try {
      const data = await saleService.getAll({ page, pageSize: 10 })
      setSales(data.items)
      setTotalPages(data.totalPages)
    } catch {
      toast.error('Failed to load sales')
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { fetchSales() }, [fetchSales])

  useEffect(() => {
    productService.getAll({ pageSize: 100, isActive: true })
      .then(data => setProducts(data.items))
      .catch(() => {})
  }, [])

  const handleAddItem = () => {
    setSaleItems([...saleItems, { productId: '', quantity: 1 }])
  }

  const handleRemoveItem = (index) => {
    setSaleItems(saleItems.filter((_, i) => i !== index))
  }

  const handleItemChange = (index, field, value) => {
    const updated = [...saleItems]
    updated[index][field] = value
    setSaleItems(updated)
    setFormErrors({})
  }

  const getProductPrice = (productId) => {
    const product = products.find(p => p.id === parseInt(productId))
    return product ? product.price : 0
  }

  const calculateTotal = () => {
    return saleItems.reduce((sum, item) => {
      const price = getProductPrice(item.productId)
      return sum + (price * (parseInt(item.quantity) || 0))
    }, 0).toFixed(2)
  }

  const validate = () => {
    const errors = {}
    if (saleItems.length === 0) errors.items = 'Add at least one item'
    saleItems.forEach((item, i) => {
      if (!item.productId) errors[`product_${i}`] = 'Select a product'
      if (!item.quantity || item.quantity < 1) errors[`qty_${i}`] = 'Min quantity is 1'
    })
    return errors
  }

  const handleCreateSale = async (e) => {
    e.preventDefault()
    const errors = validate()
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return }

    setSaving(true)
    try {
      await saleService.create({
        items: saleItems.map(item => ({
          productId: parseInt(item.productId),
          quantity: parseInt(item.quantity),
        })),
        notes: notes || undefined,
      })
      toast.success('Sale created successfully')
      setModalOpen(false)
      setSaleItems([{ productId: '', quantity: 1 }])
      setNotes('')
      fetchSales()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create sale')
    } finally {
      setSaving(false)
    }
  }

  const handleCancelClick = (sale) => {
    setSaleToCancel(sale)
    setConfirmOpen(true)
  }

  const handleCancelConfirm = async () => {
    try {
      await saleService.cancel(saleToCancel.id)
      toast.success('Sale cancelled and stock restored')
      fetchSales()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel sale')
    }
  }

  const handleViewDetail = (sale) => {
    setSelectedSale(sale)
    setDetailModal(true)
  }

  const handleOpenNewSale = () => {
    setSaleItems([{ productId: '', quantity: 1 }])
    setNotes('')
    setFormErrors({})
    setModalOpen(true)
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Sales</h1>
        <button className="btn btn-primary" onClick={handleOpenNewSale}>
          + New Sale
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-screen"><div className="spinner"></div></div>
        ) : sales.length === 0 ? (
          <p className="empty-state">No sales yet — create your first sale!</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>User</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(s => (
                <tr key={s.id}>
                  <td><strong>#{s.id}</strong></td>
                  <td>{s.username}</td>
                  <td>{s.items.length} item(s)</td>
                  <td><strong>${s.total.toFixed(2)}</strong></td>
                  <td>
                    <span className={`badge ${s.status === 'Completed' ? 'badge-success' : 'badge-danger'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => handleViewDetail(s)}
                      >
                        Detail
                      </button>
                      {isAdmin && s.status === 'Completed' && (
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleCancelClick(s)}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Modal nueva venta */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New Sale"
      >
        <form onSubmit={handleCreateSale} className="form">
          {formErrors.items && (
            <div className="alert alert-error">{formErrors.items}</div>
          )}

          <div className="sale-items">
            {saleItems.map((item, index) => (
              <div key={index} className="sale-item-row">
                <div className="form-group" style={{ flex: 2 }}>
                  <label>Product *</label>
                  <select
                    value={item.productId}
                    onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                  >
                    <option value="">Select product...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} — ${p.price.toFixed(2)} (stock: {p.stock})
                      </option>
                    ))}
                  </select>
                  {formErrors[`product_${index}`] && (
                    <span className="form-error">{formErrors[`product_${index}`]}</span>
                  )}
                </div>

                <div className="form-group form-group-sm">
                  <label>Qty *</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                  />
                  {formErrors[`qty_${index}`] && (
                    <span className="form-error">{formErrors[`qty_${index}`]}</span>
                  )}
                </div>

                <div className="form-group form-group-sm">
                  <label>Subtotal</label>
                  <div className="subtotal">
                    ${(getProductPrice(item.productId) * (parseInt(item.quantity) || 0)).toFixed(2)}
                  </div>
                </div>

                {saleItems.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    style={{ alignSelf: 'flex-end' }}
                    onClick={() => handleRemoveItem(index)}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleAddItem}
          >
            + Add Item
          </button>

          <div className="sale-total">
            <strong>Total: ${calculateTotal()}</strong>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes..."
              rows={2}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Processing...' : 'Create Sale'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal detalle */}
      <Modal
        isOpen={detailModal}
        onClose={() => setDetailModal(false)}
        title={`Sale #${selectedSale?.id}`}
      >
        {selectedSale && (
          <div className="sale-detail">
            <div className="detail-row">
              <span>User:</span><strong>{selectedSale.username}</strong>
            </div>
            <div className="detail-row">
              <span>Status:</span>
              <span className={`badge ${selectedSale.status === 'Completed' ? 'badge-success' : 'badge-danger'}`}>
                {selectedSale.status}
              </span>
            </div>
            <div className="detail-row">
              <span>Date:</span>
              <strong>{new Date(selectedSale.createdAt).toLocaleString()}</strong>
            </div>
            {selectedSale.notes && (
              <div className="detail-row">
                <span>Notes:</span><strong>{selectedSale.notes}</strong>
              </div>
            )}
            <table className="table" style={{ marginTop: '1rem' }}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {selectedSale.items.map((item, i) => (
                  <tr key={i}>
                    <td>{item.productName}</td>
                    <td>{item.quantity}</td>
                    <td>${item.unitPrice.toFixed(2)}</td>
                    <td>${item.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="sale-total">
              <strong>Total: ${selectedSale.total.toFixed(2)}</strong>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal confirmación cancelar */}
      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleCancelConfirm}
        title="Cancel Sale"
        message={`Are you sure you want to cancel sale #${saleToCancel?.id}? Stock will be restored automatically.`}
        confirmLabel="Cancel Sale"
        danger
      />
    </div>
  )
}

export default Sales