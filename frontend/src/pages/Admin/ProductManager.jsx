import { useState, useEffect, useCallback, useRef } from 'react'
import {
  FiSearch, FiPlus, FiTrash2, FiEdit2, FiEye, FiCopy,
  FiDownload, FiUpload, FiColumns, FiCheck, FiX,
  FiChevronLeft, FiChevronRight, FiPackage, FiAlertCircle,
  FiFileText, FiBarChart2, FiClipboard
} from 'react-icons/fi'
import { PiPlantFill } from 'react-icons/pi'
import './ProductManager.css'

/* ─── Sample Data ─── */
const PRODUCT_TYPES = ['Cây cảnh', 'Cây phong thủy', 'Sen đá', 'Xương rồng', 'Cây ăn quả', 'Hoa chậu', 'Cây thủy sinh']
const UNITS = ['Chậu', 'Cây', 'Bó', 'Set']

const generateId = () => 'SP' + String(Date.now()).slice(-6) + Math.random().toString(36).slice(-3).toUpperCase()

const SAMPLE_PRODUCTS = [
  { ProductID: 'SP001', ProductName: 'Monstera Deliciosa', PathImage: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200', ProductType: 'Cây cảnh', Quantity: 25, Unit: 'Chậu', Price: 450000, Description: 'Cây Monstera lá xẻ, cao 40-50cm, thích hợp trang trí nội thất.', CreateDate: '2026-01-15', UpdateDate: '2026-04-01' },
  { ProductID: 'SP002', ProductName: 'Kim Tiền', PathImage: 'https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=200', ProductType: 'Cây phong thủy', Quantity: 40, Unit: 'Chậu', Price: 350000, Description: 'Cây Kim Tiền may mắn, dễ chăm sóc, phù hợp văn phòng.', CreateDate: '2026-01-20', UpdateDate: '2026-03-28' },
  { ProductID: 'SP003', ProductName: 'Sen Đá Echeveria', PathImage: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=200', ProductType: 'Sen đá', Quantity: 100, Unit: 'Chậu', Price: 85000, Description: 'Sen đá Echeveria nhiều màu sắc, kích thước nhỏ gọn.', CreateDate: '2026-02-01', UpdateDate: '2026-04-05' },
  { ProductID: 'SP004', ProductName: 'Xương Rồng Mini', PathImage: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=200', ProductType: 'Xương rồng', Quantity: 80, Unit: 'Chậu', Price: 55000, Description: 'Xương rồng mini để bàn, nhiều loại đa dạng.', CreateDate: '2026-02-10', UpdateDate: '2026-03-20' },
  { ProductID: 'SP005', ProductName: 'Trầu Bà Đế Vương', PathImage: 'https://images.unsplash.com/photo-1645055757168-aafb30edd67f?w=200', ProductType: 'Cây cảnh', Quantity: 30, Unit: 'Chậu', Price: 280000, Description: 'Trầu bà đế vương xanh, lá to đẹp, lọc không khí tốt.', CreateDate: '2026-02-15', UpdateDate: '2026-04-02' },
  { ProductID: 'SP006', ProductName: 'Lan Hồ Điệp', PathImage: 'https://images.unsplash.com/photo-1610397648930-477b8c7f0943?w=200', ProductType: 'Hoa chậu', Quantity: 15, Unit: 'Chậu', Price: 750000, Description: 'Lan hồ điệp trắng 3-5 cành, phù hợp làm quà tặng.', CreateDate: '2026-03-01', UpdateDate: '2026-04-08' },
  { ProductID: 'SP007', ProductName: 'Lưỡi Hổ', PathImage: 'https://images.unsplash.com/photo-1572688484438-313a56e6a35e?w=200', ProductType: 'Cây phong thủy', Quantity: 55, Unit: 'Chậu', Price: 180000, Description: 'Cây lưỡi hổ cao 30-40cm, lọc không khí, dễ chăm sóc.', CreateDate: '2026-03-05', UpdateDate: '2026-04-03' },
  { ProductID: 'SP008', ProductName: 'Cây Bonsai Tùng La Hán', PathImage: 'https://images.unsplash.com/photo-1512428813834-c702c7702b78?w=200', ProductType: 'Cây phong thủy', Quantity: 8, Unit: 'Cây', Price: 1200000, Description: 'Bonsai Tùng La Hán uốn tạo dáng nghệ thuật, tuổi 5-7 năm.', CreateDate: '2026-03-10', UpdateDate: '2026-04-06' },
  { ProductID: 'SP009', ProductName: 'Cây Chanh Dây', PathImage: 'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?w=200', ProductType: 'Cây ăn quả', Quantity: 20, Unit: 'Cây', Price: 150000, Description: 'Cây chanh dây giống tốt, cho quả sau 6-8 tháng trồng.', CreateDate: '2026-03-12', UpdateDate: '2026-04-04' },
  { ProductID: 'SP010', ProductName: 'Rêu Thủy Sinh Java', PathImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200', ProductType: 'Cây thủy sinh', Quantity: 60, Unit: 'Bó', Price: 35000, Description: 'Rêu Java thủy sinh, dễ trồng, phù hợp bể cá cảnh.', CreateDate: '2026-03-15', UpdateDate: '2026-04-07' },
  { ProductID: 'SP011', ProductName: 'Cây Phát Tài', PathImage: 'https://images.unsplash.com/photo-1620803366004-119b57f54cd6?w=200', ProductType: 'Cây phong thủy', Quantity: 35, Unit: 'Chậu', Price: 520000, Description: 'Cây phát tài thân bện 3 nhánh, cao 50-60cm.', CreateDate: '2026-03-18', UpdateDate: '2026-04-09' },
  { ProductID: 'SP012', ProductName: 'Sen Đá Haworthia', PathImage: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=200', ProductType: 'Sen đá', Quantity: 90, Unit: 'Chậu', Price: 65000, Description: 'Haworthia trong suốt, tạo hình đẹp mắt.', CreateDate: '2026-03-20', UpdateDate: '2026-04-01' },
  { ProductID: 'SP013', ProductName: 'Cây Cau Tiểu Trâm', PathImage: 'https://images.unsplash.com/photo-1602923668104-8f9e03e77e62?w=200', ProductType: 'Cây cảnh', Quantity: 18, Unit: 'Chậu', Price: 320000, Description: 'Cau tiểu trâm cao 80-100cm, phù hợp phòng khách.', CreateDate: '2026-03-22', UpdateDate: '2026-04-02' },
  { ProductID: 'SP014', ProductName: 'Xương Rồng Saguaro', PathImage: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=200', ProductType: 'Xương rồng', Quantity: 12, Unit: 'Chậu', Price: 420000, Description: 'Xương rồng Saguaro cao 25-30cm, dáng đẹp độc đáo.', CreateDate: '2026-03-25', UpdateDate: '2026-04-05' },
  { ProductID: 'SP015', ProductName: 'Cây Ớt Kiểng', PathImage: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=200', ProductType: 'Cây ăn quả', Quantity: 45, Unit: 'Chậu', Price: 95000, Description: 'Cây ớt kiểng nhiều màu, vừa đẹp vừa ăn được.', CreateDate: '2026-03-28', UpdateDate: '2026-04-06' },
  { ProductID: 'SP016', ProductName: 'Hoa Hồng Chậu', PathImage: 'https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=200', ProductType: 'Hoa chậu', Quantity: 22, Unit: 'Chậu', Price: 200000, Description: 'Hoa hồng chậu đa dạng màu, nở quanh năm.', CreateDate: '2026-04-01', UpdateDate: '2026-04-08' },
  { ProductID: 'SP017', ProductName: 'Dương Xỉ Tổ Chim', PathImage: 'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?w=200', ProductType: 'Cây cảnh', Quantity: 28, Unit: 'Chậu', Price: 160000, Description: 'Dương xỉ tổ chim lá xoăn đẹp, treo hoặc để bàn.', CreateDate: '2026-04-02', UpdateDate: '2026-04-09' },
  { ProductID: 'SP018', ProductName: 'Cây Bưởi Cảnh', PathImage: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=200', ProductType: 'Cây ăn quả', Quantity: 10, Unit: 'Cây', Price: 680000, Description: 'Cây bưởi cảnh ghép, cao 80-100cm, quả đẹp.', CreateDate: '2026-04-03', UpdateDate: '2026-04-10' },
  { ProductID: 'SP019', ProductName: 'Bucephalandra Mini', PathImage: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=200', ProductType: 'Cây thủy sinh', Quantity: 50, Unit: 'Bó', Price: 75000, Description: 'Bucephalandra mini lá nhỏ, màu xanh đậm rất đẹp.', CreateDate: '2026-04-04', UpdateDate: '2026-04-10' },
  { ProductID: 'SP020', ProductName: 'Set Sen Đá Hỗn Hợp', PathImage: 'https://images.unsplash.com/photo-1446071103084-c257b5f70672?w=200', ProductType: 'Sen đá', Quantity: 30, Unit: 'Set', Price: 250000, Description: 'Set 5 chậu sen đá hỗn hợp nhiều loại, nhiều màu.', CreateDate: '2026-04-05', UpdateDate: '2026-04-11' },
]

/* ─── Column definitions ─── */
const ALL_COLUMNS = [
  { key: 'ProductID', label: 'Mã SP', defaultVisible: true },
  { key: 'PathImage', label: 'Ảnh', defaultVisible: true },
  { key: 'ProductName', label: 'Tên sản phẩm', defaultVisible: true },
  { key: 'ProductType', label: 'Loại', defaultVisible: true },
  { key: 'Quantity', label: 'Số lượng', defaultVisible: true },
  { key: 'Unit', label: 'Đơn vị', defaultVisible: true },
  { key: 'Price', label: 'Giá', defaultVisible: true },
  { key: 'Description', label: 'Mô tả', defaultVisible: false },
  { key: 'CreateDate', label: 'Ngày tạo', defaultVisible: false },
  { key: 'UpdateDate', label: 'Ngày cập nhật', defaultVisible: true },
]

/* ─── Helper: format currency ─── */
const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

/* ─── Helper: export functions ─── */
function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function exportJSON(data) {
  downloadFile(JSON.stringify(data, null, 2), 'products.json', 'application/json')
}

function exportCSV(data) {
  if (!data.length) return
  const headers = Object.keys(data[0])
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      let val = row[h] ?? ''
      if (typeof val === 'string' && (val.includes(',') || val.includes('"') || val.includes('\n'))) {
        val = '"' + val.replace(/"/g, '""') + '"'
      }
      return val
    }).join(','))
  ].join('\n')
  downloadFile('\uFEFF' + csv, 'products.csv', 'text/csv;charset=utf-8')
}

function exportXML(data) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<Products>\n'
  data.forEach(p => {
    xml += '  <Product>\n'
    Object.entries(p).forEach(([k, v]) => {
      xml += `    <${k}>${v}</${k}>\n`
    })
    xml += '  </Product>\n'
  })
  xml += '</Products>'
  downloadFile(xml, 'products.xml', 'application/xml')
}

/* ─── Helper: import functions ─── */
function parseCSV(text) {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  return lines.slice(1).map(line => {
    const values = []
    let current = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') {
        inQuotes = !inQuotes
      } else if (line[i] === ',' && !inQuotes) {
        values.push(current.trim())
        current = ''
      } else {
        current += line[i]
      }
    }
    values.push(current.trim())
    const obj = {}
    headers.forEach((h, i) => {
      let val = values[i] || ''
      if (h === 'Quantity' || h === 'Price') val = Number(val) || 0
      obj[h] = val
    })
    return obj
  })
}

function parseXML(text) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(text, 'text/xml')
  const products = doc.querySelectorAll('Product')
  return Array.from(products).map(p => {
    const obj = {}
    ALL_COLUMNS.forEach(col => {
      const el = p.querySelector(col.key)
      let val = el ? el.textContent : ''
      if (col.key === 'Quantity' || col.key === 'Price') val = Number(val) || 0
      obj[col.key] = val
    })
    return obj
  })
}

/* ════════════════════════════════════════════
   PRODUCT MANAGER COMPONENT
   ════════════════════════════════════════════ */
function ProductManager() {
  const [products, setProducts] = useState(SAMPLE_PRODUCTS)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [selectedIds, setSelectedIds] = useState([])
  const [visibleColumns, setVisibleColumns] = useState(() =>
    ALL_COLUMNS.filter(c => c.defaultVisible).map(c => c.key)
  )
  const [showColumnToggle, setShowColumnToggle] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [modal, setModal] = useState({ open: false, mode: 'add', product: null })
  const [toast, setToast] = useState(null)
  const fileInputRef = useRef(null)

  /* Toast helper */
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  /* ── Filtered & Paginated Data ── */
  const filteredProducts = products.filter(p => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      p.ProductID.toLowerCase().includes(q) ||
      p.ProductName.toLowerCase().includes(q) ||
      p.Description.toLowerCase().includes(q) ||
      p.ProductType.toLowerCase().includes(q)
    )
  })

  const totalPages = Math.ceil(filteredProducts.length / perPage)
  const startIdx = (currentPage - 1) * perPage
  const paginatedProducts = filteredProducts.slice(startIdx, startIdx + perPage)

  useEffect(() => { setCurrentPage(1) }, [searchQuery, perPage])

  /* ── Selection ── */
  const isAllSelected = paginatedProducts.length > 0 && paginatedProducts.every(p => selectedIds.includes(p.ProductID))

  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(prev => prev.filter(id => !paginatedProducts.find(p => p.ProductID === id)))
    } else {
      const pageIds = paginatedProducts.map(p => p.ProductID)
      setSelectedIds(prev => [...new Set([...prev, ...pageIds])])
    }
  }

  /* ── CRUD ── */
  const handleAdd = () => {
    setModal({
      open: true,
      mode: 'add',
      product: {
        ProductID: generateId(),
        ProductName: '', PathImage: '', ProductType: PRODUCT_TYPES[0],
        Quantity: 0, Unit: UNITS[0], Price: 0, Description: '',
        CreateDate: new Date().toISOString().split('T')[0],
        UpdateDate: new Date().toISOString().split('T')[0],
      }
    })
  }

  const handleEdit = (product) => {
    setModal({ open: true, mode: 'edit', product: { ...product } })
  }

  const handleView = (product) => {
    setModal({ open: true, mode: 'view', product })
  }

  const handleSave = (data) => {
    if (modal.mode === 'add') {
      setProducts(prev => [{ ...data, UpdateDate: new Date().toISOString().split('T')[0] }, ...prev])
      showToast('Đã thêm sản phẩm mới!')
    } else {
      setProducts(prev => prev.map(p =>
        p.ProductID === data.ProductID ? { ...data, UpdateDate: new Date().toISOString().split('T')[0] } : p
      ))
      showToast('Đã cập nhật sản phẩm!')
    }
    setModal({ open: false, mode: 'add', product: null })
  }

  const handleDelete = (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return
    setProducts(prev => prev.filter(p => p.ProductID !== id))
    setSelectedIds(prev => prev.filter(x => x !== id))
    showToast('Đã xóa sản phẩm!')
  }

  const handleDeleteSelected = () => {
    if (!selectedIds.length) return
    if (!window.confirm(`Bạn có chắc muốn xóa ${selectedIds.length} sản phẩm đã chọn?`)) return
    setProducts(prev => prev.filter(p => !selectedIds.includes(p.ProductID)))
    setSelectedIds([])
    showToast(`Đã xóa ${selectedIds.length} sản phẩm!`)
  }

  /* ── Copy ── */
  const handleCopy = (product) => {
    const copied = {
      ...product,
      ProductID: generateId(),
      ProductName: product.ProductName + ' (Bản sao)',
      CreateDate: new Date().toISOString().split('T')[0],
      UpdateDate: new Date().toISOString().split('T')[0],
    }
    setProducts(prev => [copied, ...prev])
    showToast('Đã sao chép sản phẩm!')
  }

  const handleCopySelected = () => {
    if (!selectedIds.length) return
    const copies = products
      .filter(p => selectedIds.includes(p.ProductID))
      .map(p => ({
        ...p,
        ProductID: generateId(),
        ProductName: p.ProductName + ' (Bản sao)',
        CreateDate: new Date().toISOString().split('T')[0],
        UpdateDate: new Date().toISOString().split('T')[0],
      }))
    setProducts(prev => [...copies, ...prev])
    setSelectedIds([])
    showToast(`Đã sao chép ${copies.length} sản phẩm!`)
  }

  /* ── Import ── */
  const handleImport = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const text = ev.target.result
        let imported = []

        if (file.name.endsWith('.json')) {
          imported = JSON.parse(text)
        } else if (file.name.endsWith('.csv')) {
          imported = parseCSV(text)
        } else if (file.name.endsWith('.xml')) {
          imported = parseXML(text)
        } else {
          showToast('Định dạng file không hỗ trợ! Chỉ hỗ trợ JSON, CSV, XML.', 'error')
          return
        }

        if (!Array.isArray(imported) || !imported.length) {
          showToast('File không chứa dữ liệu hợp lệ!', 'error')
          return
        }

        const withIds = imported.map(p => ({
          ...p,
          ProductID: p.ProductID || generateId(),
          Quantity: Number(p.Quantity) || 0,
          Price: Number(p.Price) || 0,
        }))

        setProducts(prev => [...withIds, ...prev])
        showToast(`Đã import ${withIds.length} sản phẩm!`)
      } catch {
        showToast('Lỗi đọc file! Kiểm tra định dạng dữ liệu.', 'error')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  /* ── Column Toggle ── */
  const toggleColumn = (key) => {
    setVisibleColumns(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    )
  }

  /* ── Keyboard Shortcuts ── */
  useEffect(() => {
    const handler = (e) => {
      if (e.altKey) {
        switch (e.key.toLowerCase()) {
          case 'n':
            e.preventDefault()
            handleAdd()
            break
          case 's':
            e.preventDefault()
            if (modal.open && modal.mode !== 'view') {
              document.getElementById('pm-form-submit')?.click()
            }
            break
          case 'h':
            e.preventDefault()
            setModal({ open: false, mode: 'add', product: null })
            break
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [modal.open, modal.mode])

  /* Close dropdowns on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest('.pm-dropdown')) {
        setShowColumnToggle(false)
        setShowExportMenu(false)
      }
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  /* ── Render cell value ── */
  const renderCell = (product, colKey) => {
    switch (colKey) {
      case 'PathImage':
        return product.PathImage ? (
          <img src={product.PathImage} alt="" className="pm-table__img" />
        ) : <div className="pm-table__img" />
      case 'ProductName':
        return <span className="pm-table__product-name">{product.ProductName}</span>
      case 'ProductType':
        return <span className="pm-table__type-badge">{product.ProductType}</span>
      case 'Price':
        return formatPrice(product.Price)
      case 'Quantity':
        return product.Quantity.toLocaleString('vi-VN')
      default:
        return product[colKey]
    }
  }

  /* ─── Pagination helper ─── */
  const getPageNumbers = () => {
    const pages = []
    const maxVisible = 5
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2))
    let end = Math.min(totalPages, start + maxVisible - 1)
    if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1)
    for (let i = start; i <= end; i++) pages.push(i)
    return pages
  }

  /* ═══════════ RENDER ═══════════ */
  return (
    <div className="pm">
      {/* Page Header */}
      <div className="pm-page-header">
        <div className="pm-page-header__left">
          <h1>Quản lý sản phẩm</h1>
          <p>Quản lý danh sách sản phẩm cây cảnh của cửa hàng</p>
        </div>
        <div className="pm-page-header__stats">
          <div className="pm-stat-card">
            <div className="pm-stat-card__value">{products.length}</div>
            <div className="pm-stat-card__label">Tổng sản phẩm</div>
          </div>
          <div className="pm-stat-card">
            <div className="pm-stat-card__value">{new Set(products.map(p => p.ProductType)).size}</div>
            <div className="pm-stat-card__label">Loại sản phẩm</div>
          </div>
        </div>
      </div>

      {/* Selection Bar */}
      {selectedIds.length > 0 && (
        <div className="pm-selection-bar">
          <span className="pm-selection-bar__count">
            <FiCheck size={14} /> Đã chọn {selectedIds.length} sản phẩm
          </span>
          <div className="pm-selection-bar__actions">
            <button className="pm-btn pm-btn--small" onClick={handleCopySelected}>
              <FiCopy size={14} /> Sao chép
            </button>
            <button className="pm-btn pm-btn--small pm-btn--danger" onClick={handleDeleteSelected}>
              <FiTrash2 size={14} /> Xóa
            </button>
            <button className="pm-btn pm-btn--small" onClick={() => setSelectedIds([])}>
              <FiX size={14} /> Bỏ chọn
            </button>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="pm-toolbar">
        <div className="pm-toolbar__left">
          <div className="pm-search">
            <FiSearch className="pm-search__icon" size={16} />
            <input
              type="text"
              className="pm-search__input"
              placeholder="Tìm kiếm theo tên, mã, mô tả..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="pm-search-input"
            />
          </div>
        </div>

        <div className="pm-toolbar__right">
          {/* Add */}
          <button className="pm-btn pm-btn--primary" onClick={handleAdd} id="pm-btn-add">
            <FiPlus size={16} /> Thêm mới
            <span className="pm-btn__kbd">Alt+N</span>
          </button>

          {/* Import */}
          <button className="pm-btn" onClick={handleImport} id="pm-btn-import">
            <FiUpload size={15} /> Import
          </button>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            accept=".json,.csv,.xml"
            onChange={handleFileChange}
          />

          {/* Export */}
          <div className="pm-dropdown">
            <button
              className="pm-btn"
              onClick={(e) => { e.stopPropagation(); setShowExportMenu(!showExportMenu); setShowColumnToggle(false) }}
              id="pm-btn-export"
            >
              <FiDownload size={15} /> Export
            </button>
            {showExportMenu && (
              <div className="pm-dropdown__menu">
                <button className="pm-dropdown__item" onClick={() => { exportJSON(filteredProducts); setShowExportMenu(false); showToast('Đã export JSON!') }}>
                  <FiFileText size={14} /> Export JSON
                </button>
                <button className="pm-dropdown__item" onClick={() => { exportCSV(filteredProducts); setShowExportMenu(false); showToast('Đã export CSV!') }}>
                  <FiBarChart2 size={14} /> Export CSV (Excel)
                </button>
                <button className="pm-dropdown__item" onClick={() => { exportXML(filteredProducts); setShowExportMenu(false); showToast('Đã export XML!') }}>
                  <FiClipboard size={14} /> Export XML
                </button>
              </div>
            )}
          </div>

          {/* Column toggle */}
          <div className="pm-dropdown">
            <button
              className="pm-btn"
              onClick={(e) => { e.stopPropagation(); setShowColumnToggle(!showColumnToggle); setShowExportMenu(false) }}
              id="pm-btn-columns"
            >
              <FiColumns size={15} /> Cột
            </button>
            {showColumnToggle && (
              <div className="pm-col-toggle" onClick={(e) => e.stopPropagation()}>
                <div className="pm-col-toggle__title">Hiển thị cột</div>
                {ALL_COLUMNS.map(col => (
                  <div
                    key={col.key}
                    className="pm-col-toggle__item"
                    onClick={() => toggleColumn(col.key)}
                  >
                    <div className={`pm-col-toggle__checkbox ${visibleColumns.includes(col.key) ? 'pm-col-toggle__checkbox--checked' : ''}`}>
                      {visibleColumns.includes(col.key) && <FiCheck size={12} />}
                    </div>
                    <span className="pm-col-toggle__label">{col.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="pm-table-wrap">
        <div className="pm-table-scroll">
          <table className="pm-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <div className={`pm-checkbox ${isAllSelected ? 'pm-checkbox--checked' : ''}`} onClick={toggleSelectAll}>
                    {isAllSelected && <FiCheck size={12} />}
                  </div>
                </th>
                {ALL_COLUMNS.filter(c => visibleColumns.includes(c.key)).map(col => (
                  <th key={col.key}>{col.label}</th>
                ))}
                <th style={{ width: '140px' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumns.length + 2}>
                    <div className="pm-empty">
                      <FiPackage className="pm-empty__icon" size={48} />
                      <div className="pm-empty__title">Không tìm thấy sản phẩm</div>
                      <div className="pm-empty__text">
                        {searchQuery ? 'Thử thay đổi từ khóa tìm kiếm' : 'Bắt đầu thêm sản phẩm mới'}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedProducts.map(product => (
                  <tr
                    key={product.ProductID}
                    className={selectedIds.includes(product.ProductID) ? 'pm-table__row--selected' : ''}
                  >
                    <td>
                      <div
                        className={`pm-checkbox ${selectedIds.includes(product.ProductID) ? 'pm-checkbox--checked' : ''}`}
                        onClick={() => toggleSelect(product.ProductID)}
                      >
                        {selectedIds.includes(product.ProductID) && <FiCheck size={12} />}
                      </div>
                    </td>
                    {ALL_COLUMNS.filter(c => visibleColumns.includes(c.key)).map(col => (
                      <td key={col.key}>{renderCell(product, col.key)}</td>
                    ))}
                    <td>
                      <div className="pm-table__actions">
                        <button className="pm-table__action-btn" title="Xem chi tiết" onClick={() => handleView(product)}>
                          <FiEye size={15} />
                        </button>
                        <button className="pm-table__action-btn" title="Sửa" onClick={() => handleEdit(product)}>
                          <FiEdit2 size={15} />
                        </button>
                        <button className="pm-table__action-btn" title="Sao chép" onClick={() => handleCopy(product)}>
                          <FiCopy size={15} />
                        </button>
                        <button className="pm-table__action-btn pm-table__action-btn--danger" title="Xóa" onClick={() => handleDelete(product.ProductID)}>
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredProducts.length > 0 && (
          <div className="pm-pagination">
            <div className="pm-pagination__info">
              Hiển thị <strong>{startIdx + 1}-{Math.min(startIdx + perPage, filteredProducts.length)}</strong> / <strong>{filteredProducts.length}</strong> sản phẩm
            </div>

            <div className="pm-pagination__controls">
              <button
                className="pm-pagination__btn"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
              >
                <FiChevronLeft size={16} />
              </button>
              {getPageNumbers().map(page => (
                <button
                  key={page}
                  className={`pm-pagination__btn ${currentPage === page ? 'pm-pagination__btn--active' : ''}`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
              <button
                className="pm-pagination__btn"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
              >
                <FiChevronRight size={16} />
              </button>
            </div>

            <div className="pm-pagination__per-page">
              <label>Hiển thị</label>
              <select
                value={perPage}
                onChange={(e) => setPerPage(Number(e.target.value))}
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        )}

        {/* Shortcuts hint */}
        <div className="pm-shortcuts">
          <div className="pm-shortcuts__item">
            <span className="pm-shortcuts__key">Alt+N</span> Thêm mới
          </div>
          <div className="pm-shortcuts__item">
            <span className="pm-shortcuts__key">Alt+S</span> Lưu
          </div>
          <div className="pm-shortcuts__item">
            <span className="pm-shortcuts__key">Alt+H</span> Đóng modal
          </div>
        </div>
      </div>

      {/* ── Modal ── */}
      {modal.open && (
        <div className="pm-modal-overlay" onClick={() => setModal({ open: false, mode: 'add', product: null })}>
          <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pm-modal__header">
              <h2 className="pm-modal__title">
                {modal.mode === 'add' && <><PiPlantFill size={18} /> Thêm sản phẩm mới</>}
                {modal.mode === 'edit' && <><FiEdit2 size={18} /> Chỉnh sửa sản phẩm</>}
                {modal.mode === 'view' && <><FiEye size={18} /> Chi tiết sản phẩm</>}
              </h2>
              <button className="pm-modal__close" onClick={() => setModal({ open: false, mode: 'add', product: null })}>
                <FiX size={18} />
              </button>
            </div>

            {modal.mode === 'view' ? (
              <div className="pm-modal__body">
                <ViewProduct product={modal.product} />
              </div>
            ) : (
              <ProductForm
                product={modal.product}
                onSave={handleSave}
                onCancel={() => setModal({ open: false, mode: 'add', product: null })}
                mode={modal.mode}
              />
            )}
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`pm-toast pm-toast--${toast.type}`}>
          {toast.type === 'success' ? <FiCheck size={16} /> : <FiAlertCircle size={16} />}
          {toast.message}
        </div>
      )}
    </div>
  )
}

/* ════════════════════════════════════════════
   VIEW PRODUCT (Detail)
   ════════════════════════════════════════════ */
function ViewProduct({ product }) {
  return (
    <div className="pm-detail">
      <div className="pm-detail__item">
        <span className="pm-detail__label">Mã sản phẩm</span>
        <span className="pm-detail__value">{product.ProductID}</span>
      </div>
      <div className="pm-detail__item">
        <span className="pm-detail__label">Tên sản phẩm</span>
        <span className="pm-detail__value">{product.ProductName}</span>
      </div>
      <div className="pm-detail__item">
        <span className="pm-detail__label">Loại sản phẩm</span>
        <span className="pm-detail__value">{product.ProductType}</span>
      </div>
      <div className="pm-detail__item">
        <span className="pm-detail__label">Đơn giá</span>
        <span className="pm-detail__value">{formatPrice(product.Price)}</span>
      </div>
      <div className="pm-detail__item">
        <span className="pm-detail__label">Số lượng</span>
        <span className="pm-detail__value">{product.Quantity} {product.Unit}</span>
      </div>
      <div className="pm-detail__item">
        <span className="pm-detail__label">Đơn vị</span>
        <span className="pm-detail__value">{product.Unit}</span>
      </div>
      {product.PathImage && (
        <div className="pm-detail__item pm-detail--full">
          <span className="pm-detail__label">Ảnh sản phẩm</span>
          <img src={product.PathImage} alt="" className="pm-detail__img" />
        </div>
      )}
      <div className="pm-detail__item pm-detail--full">
        <span className="pm-detail__label">Mô tả</span>
        <span className="pm-detail__value">{product.Description || '—'}</span>
      </div>
      <div className="pm-detail__item">
        <span className="pm-detail__label">Ngày tạo</span>
        <span className="pm-detail__value">{product.CreateDate}</span>
      </div>
      <div className="pm-detail__item">
        <span className="pm-detail__label">Ngày cập nhật</span>
        <span className="pm-detail__value">{product.UpdateDate}</span>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════
   PRODUCT FORM (Add/Edit)
   ════════════════════════════════════════════ */
function ProductForm({ product, onSave, onCancel, mode }) {
  const [form, setForm] = useState({ ...product })

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.ProductName.trim()) {
      alert('Vui lòng nhập tên sản phẩm!')
      return
    }
    onSave({
      ...form,
      Quantity: Number(form.Quantity) || 0,
      Price: Number(form.Price) || 0,
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="pm-modal__body">
        <div className="pm-form-grid">
          {/* ProductID */}
          <div className="pm-form__group">
            <label className="pm-form__label">Mã sản phẩm</label>
            <input
              type="text"
              className="pm-form__input"
              value={form.ProductID}
              readOnly
            />
          </div>

          {/* ProductName */}
          <div className="pm-form__group">
            <label className="pm-form__label">Tên sản phẩm *</label>
            <input
              type="text"
              className="pm-form__input"
              value={form.ProductName}
              onChange={(e) => handleChange('ProductName', e.target.value)}
              placeholder="Nhập tên sản phẩm"
              required
              autoFocus
            />
          </div>

          {/* ProductType */}
          <div className="pm-form__group">
            <label className="pm-form__label">Loại sản phẩm</label>
            <select
              className="pm-form__select"
              value={form.ProductType}
              onChange={(e) => handleChange('ProductType', e.target.value)}
            >
              {PRODUCT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Price */}
          <div className="pm-form__group">
            <label className="pm-form__label">Giá (VNĐ)</label>
            <input
              type="number"
              className="pm-form__input"
              value={form.Price}
              onChange={(e) => handleChange('Price', e.target.value)}
              min="0"
            />
          </div>

          {/* Quantity */}
          <div className="pm-form__group">
            <label className="pm-form__label">Số lượng</label>
            <input
              type="number"
              className="pm-form__input"
              value={form.Quantity}
              onChange={(e) => handleChange('Quantity', e.target.value)}
              min="0"
            />
          </div>

          {/* Unit */}
          <div className="pm-form__group">
            <label className="pm-form__label">Đơn vị</label>
            <select
              className="pm-form__select"
              value={form.Unit}
              onChange={(e) => handleChange('Unit', e.target.value)}
            >
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>

          {/* PathImage */}
          <div className="pm-form__group pm-form-grid--full">
            <label className="pm-form__label">Đường dẫn ảnh</label>
            <input
              type="text"
              className="pm-form__input"
              value={form.PathImage}
              onChange={(e) => handleChange('PathImage', e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {/* Description */}
          <div className="pm-form__group pm-form-grid--full">
            <label className="pm-form__label">Mô tả</label>
            <textarea
              className="pm-form__textarea"
              value={form.Description}
              onChange={(e) => handleChange('Description', e.target.value)}
              placeholder="Nhập mô tả sản phẩm..."
              rows={3}
            />
          </div>
        </div>
      </div>

      <div className="pm-modal__footer">
        <button type="button" className="pm-btn" onClick={onCancel}>
          Hủy <span className="pm-btn__kbd">Alt+H</span>
        </button>
        <button type="submit" className="pm-btn pm-btn--primary" id="pm-form-submit">
          {mode === 'add' ? 'Thêm sản phẩm' : 'Lưu thay đổi'}
          <span className="pm-btn__kbd">Alt+S</span>
        </button>
      </div>
    </form>
  )
}

export default ProductManager
