import React, { useState } from 'react'
import {
  View, Text, FlatList, TouchableOpacity, Image,
  TextInput, StyleSheet, Modal, ScrollView,
  Alert, KeyboardAvoidingView, Platform,
} from 'react-native'
import { COLORS, FONTS, formatPrice } from '../theme'
import { INITIAL_PRODUCTS, PLANT_TYPES, UNITS } from '../data/testData'

const STATUS_OPTIONS = ['Đang bán', 'Hết hàng', 'Ngừng bán']

export default function ProductsScreen() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('Tất cả')
  const [modal, setModal] = useState({ visible: false, mode: 'add', product: null })
  const [toast, setToast] = useState(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const filtered = products.filter(p => {
    const matchSearch = !search ||
      p.ProductName.toLowerCase().includes(search.toLowerCase()) ||
      p.ProductType.toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === 'Tất cả' || p.ProductType === filterType
    return matchSearch && matchType
  })

  const handleAdd = () => setModal({
    visible: true, mode: 'add',
    product: {
      id: null, ProductName: '', ProductType: PLANT_TYPES[0],
      Price: '', Quantity: '', Unit: UNITS[0],
      PathImage: '', Description: '', Status: 'Đang bán',
    }
  })

  const handleEdit = (product) => setModal({ visible: true, mode: 'edit', product: { ...product } })
  const handleView = (product) => setModal({ visible: true, mode: 'view', product })

  const handleSave = (data) => {
    if (modal.mode === 'add') {
      setProducts(prev => [{ ...data, id: Date.now(), Price: Number(data.Price) || 0, Quantity: Number(data.Quantity) || 0 }, ...prev])
      showToast('🌱 Đã thêm cây mới!')
    } else {
      setProducts(prev => prev.map(p =>
        p.id === data.id ? { ...data, Price: Number(data.Price) || 0, Quantity: Number(data.Quantity) || 0 } : p
      ))
      showToast('✏️ Đã cập nhật!')
    }
    setModal({ visible: false, mode: 'add', product: null })
  }

  const handleDelete = (product) => {
    Alert.alert(
      'Xóa sản phẩm',
      `Xóa "${product.ProductName}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa', style: 'destructive',
          onPress: () => {
            setProducts(prev => prev.filter(p => p.id !== product.id))
            showToast('🗑️ Đã xóa sản phẩm!')
          }
        }
      ]
    )
  }

  const allTypes = ['Tất cả', ...PLANT_TYPES]

  const renderProduct = ({ item }) => (
    <View style={[styles.card, { borderLeftColor: item.Quantity === 0 ? COLORS.danger : item.Quantity < 20 ? COLORS.warning : COLORS.primary }]}>
      <Image source={{ uri: item.PathImage || 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200' }} style={styles.cardImg} />
      <View style={styles.cardInfo}>
        <Text style={styles.cardType}>{item.ProductType}</Text>
        <Text style={styles.cardName} numberOfLines={1}>{item.ProductName}</Text>
        <Text style={styles.cardPrice}>{formatPrice(item.Price)}</Text>
        <Text style={[
          styles.cardQty,
          item.Quantity === 0 && { color: COLORS.danger },
          item.Quantity > 0 && item.Quantity < 20 && { color: COLORS.warning },
        ]}>
          {item.Quantity === 0 ? '❌ Hết hàng' : `🪴 ${item.Quantity} ${item.Unit}`}
        </Text>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => handleView(item)}>
          <Text style={styles.actionIcon}>👁</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.actionBtnGreen]} onPress={() => handleEdit(item)}>
          <Text style={styles.actionIcon}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.actionBtnRed]} onPress={() => handleDelete(item)}>
          <Text style={styles.actionIcon}>🗑</Text>
        </TouchableOpacity>
      </View>
    </View>
  )

  return (
    <View style={styles.container}>
      {/* Search + Add */}
      <View style={styles.toolbar}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm cây cảnh..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Chips */}
      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={styles.chipsRow} contentContainerStyle={{ paddingRight: 16 }}>
        {allTypes.map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.chip, filterType === t && styles.chipActive]}
            onPress={() => setFilterType(t)}
          >
            <Text style={[styles.chipText, filterType === t && styles.chipTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Stats */}
      <View style={styles.statsRow}>
        <Text style={styles.statsText}><Text style={{ color: COLORS.textMain, fontWeight: '700' }}>{filtered.length}</Text> sản phẩm</Text>
        <Text style={styles.statsText}>{products.filter(p => p.Quantity === 0).length} hết · {products.filter(p => p.Quantity > 0 && p.Quantity < 20).length} sắp hết</Text>
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        renderItem={renderProduct}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ padding: 12, paddingTop: 0 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🌵</Text>
            <Text style={styles.emptyTitle}>Không tìm thấy</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={handleAdd}>
              <Text style={styles.emptyBtnText}>+ Thêm cây mới</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Toast */}
      {toast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}

      {/* Modal */}
      <ProductModal
        visible={modal.visible}
        mode={modal.mode}
        product={modal.product}
        onSave={handleSave}
        onClose={() => setModal({ visible: false, mode: 'add', product: null })}
      />
    </View>
  )
}

/* ── Product Modal ── */
function ProductModal({ visible, mode, product, onSave, onClose }) {
  const [form, setForm] = useState(product || {})
  const [typeIndex, setTypeIndex] = useState(0)
  const [unitIndex, setUnitIndex] = useState(0)

  React.useEffect(() => {
    if (product) {
      setForm(product)
      setTypeIndex(PLANT_TYPES.indexOf(product.ProductType) >= 0 ? PLANT_TYPES.indexOf(product.ProductType) : 0)
      setUnitIndex(UNITS.indexOf(product.Unit) >= 0 ? UNITS.indexOf(product.Unit) : 0)
    }
  }, [product])

  const isView = mode === 'view'
  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  const handleSubmit = () => {
    if (!form.ProductName?.trim()) { Alert.alert('Lỗi', 'Vui lòng nhập tên sản phẩm!'); return }
    onSave({ ...form, ProductType: PLANT_TYPES[typeIndex], Unit: UNITS[unitIndex] })
  }

  if (!product) return null

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={mStyles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%' }}>
          <View style={mStyles.sheet}>
            {/* Handle */}
            <View style={mStyles.handle} />

            {/* Header */}
            <View style={mStyles.header}>
              <Text style={mStyles.title}>
                {mode === 'add' ? '🌱 Thêm cây mới' : mode === 'edit' ? '✏️ Chỉnh sửa' : '🔍 Chi tiết'}
              </Text>
              <TouchableOpacity style={mStyles.closeBtn} onPress={onClose}>
                <Text style={mStyles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false}>
              {form.PathImage ? (
                <Image source={{ uri: form.PathImage }} style={mStyles.imgPreview} />
              ) : (
                <View style={mStyles.imgPlaceholder}><Text style={{ fontSize: 40 }}>🌿</Text></View>
              )}

              <View style={mStyles.body}>
                {isView ? (
                  /* View Mode */
                  <View>
                    {[
                      ['Tên sản phẩm', form.ProductName],
                      ['Loại', form.ProductType],
                      ['Giá bán', formatPrice(form.Price)],
                      ['Số lượng', `${form.Quantity} ${form.Unit}`],
                      ['Trạng thái', form.Status],
                    ].map(([label, value]) => (
                      <View key={label} style={mStyles.detailRow}>
                        <Text style={mStyles.detailLabel}>{label}</Text>
                        <Text style={mStyles.detailValue}>{value}</Text>
                      </View>
                    ))}
                    {form.Description ? (
                      <View style={mStyles.detailRow}>
                        <Text style={mStyles.detailLabel}>Mô tả</Text>
                        <Text style={[mStyles.detailValue, { lineHeight: 20 }]}>{form.Description}</Text>
                      </View>
                    ) : null}
                    <TouchableOpacity style={mStyles.saveBtn} onPress={onClose}>
                      <Text style={mStyles.saveBtnText}>Đóng</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  /* Add/Edit Mode */
                  <View>
                    <Text style={mStyles.label}>Tên sản phẩm *</Text>
                    <TextInput style={mStyles.input} value={form.ProductName} onChangeText={v => set('ProductName', v)} placeholder="VD: Monstera Deliciosa" placeholderTextColor={COLORS.textMuted} autoFocus={true} />

                    <Text style={mStyles.label}>Loại cây</Text>
                    <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                      {PLANT_TYPES.map((t, i) => (
                        <TouchableOpacity key={t} style={[mStyles.chip, i === typeIndex && mStyles.chipActive]} onPress={() => setTypeIndex(i)}>
                          <Text style={[mStyles.chipText, i === typeIndex && mStyles.chipTextActive]}>{t}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>

                    <View style={{ flexDirection: 'row', gap: 12 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={mStyles.label}>Giá (VNĐ)</Text>
                        <TextInput style={mStyles.input} value={String(form.Price || '')} onChangeText={v => set('Price', v)} keyboardType="numeric" placeholder="0" placeholderTextColor={COLORS.textMuted} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={mStyles.label}>Số lượng</Text>
                        <TextInput style={mStyles.input} value={String(form.Quantity || '')} onChangeText={v => set('Quantity', v)} keyboardType="numeric" placeholder="0" placeholderTextColor={COLORS.textMuted} />
                      </View>
                    </View>

                    <Text style={mStyles.label}>Đơn vị</Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                      {UNITS.map((u, i) => (
                        <TouchableOpacity key={u} style={[mStyles.chip, i === unitIndex && mStyles.chipActive]} onPress={() => setUnitIndex(i)}>
                          <Text style={[mStyles.chipText, i === unitIndex && mStyles.chipTextActive]}>{u}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <Text style={mStyles.label}>Trạng thái</Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                      {STATUS_OPTIONS.map(s => (
                        <TouchableOpacity key={s} style={[mStyles.chip, form.Status === s && mStyles.chipActive]} onPress={() => set('Status', s)}>
                          <Text style={[mStyles.chipText, form.Status === s && mStyles.chipTextActive]}>{s}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <Text style={mStyles.label}>URL ảnh</Text>
                    <TextInput style={mStyles.input} value={form.PathImage} onChangeText={v => set('PathImage', v)} placeholder="https://..." placeholderTextColor={COLORS.textMuted} autoCapitalize="none" />

                    <Text style={mStyles.label}>Mô tả</Text>
                    <TextInput style={[mStyles.input, { height: 80, textAlignVertical: 'top' }]} value={form.Description} onChangeText={v => set('Description', v)} placeholder="Nhập mô tả..." placeholderTextColor={COLORS.textMuted} multiline={true} numberOfLines={3} />

                    <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
                      <TouchableOpacity style={mStyles.cancelBtn} onPress={onClose}>
                        <Text style={mStyles.cancelBtnText}>Hủy</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={mStyles.saveBtn} onPress={handleSubmit}>
                        <Text style={mStyles.saveBtnText}>{mode === 'add' ? '🌱 Thêm cây' : '💾 Lưu'}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  toolbar: { flexDirection: 'row', gap: 10, padding: 12, paddingBottom: 8 },
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 24,
    paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  searchIcon: { fontSize: 14 },
  searchInput: { flex: 1, ...FONTS.regular, color: COLORS.textMain, fontSize: 14 },
  addBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  addBtnText: { color: '#0d1117', fontSize: 26, lineHeight: 30, fontWeight: '700' },

  chipsRow: { paddingLeft: 12, marginBottom: 4 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginRight: 8,
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: 'rgba(74,222,128,0.15)', borderColor: COLORS.primary },
  chipText: { ...FONTS.semibold, color: COLORS.textMuted, fontSize: 13 },
  chipTextActive: { color: COLORS.primary },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12, marginBottom: 8 },
  statsText: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 12 },

  card: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14, marginBottom: 10, overflow: 'hidden', borderLeftWidth: 3,
  },
  cardImg: { width: 72, height: 90, resizeMode: 'cover' },
  cardInfo: { flex: 1, padding: 10, gap: 2 },
  cardType: { ...FONTS.bold, color: COLORS.primary, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  cardName: { ...FONTS.bold, color: COLORS.textMain, fontSize: 14 },
  cardPrice: { ...FONTS.bold, color: COLORS.accent, fontSize: 13 },
  cardQty: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 12 },
  cardActions: { justifyContent: 'space-around', paddingVertical: 8, paddingHorizontal: 6 },
  actionBtn: {
    width: 30, height: 30, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  actionBtnGreen: { backgroundColor: 'rgba(74,222,128,0.12)', borderColor: COLORS.primary },
  actionBtnRed: { backgroundColor: 'rgba(239,68,68,0.12)', borderColor: COLORS.danger },
  actionIcon: { fontSize: 14 },

  empty: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { ...FONTS.bold, color: COLORS.textSub, fontSize: 16 },
  emptyBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24, marginTop: 8 },
  emptyBtnText: { ...FONTS.bold, color: '#0d1117', fontSize: 14 },

  toast: {
    position: 'absolute', bottom: 20, left: 20, right: 20,
    backgroundColor: 'rgba(16,185,129,0.2)', borderRadius: 24, padding: 14,
    borderWidth: 1, borderColor: 'rgba(16,185,129,0.4)', alignItems: 'center',
  },
  toastText: { ...FONTS.semibold, color: COLORS.success, fontSize: 14 },
})

const mStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#161b22', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '95%', width: '100%',
    borderWidth: 1, borderColor: COLORS.border, borderBottomWidth: 0,
  },
  handle: { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 6 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { ...FONTS.bold, color: COLORS.textMain, fontSize: 16 },
  closeBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.08)', justifyContent: 'center', alignItems: 'center' },
  closeText: { ...FONTS.semibold, color: COLORS.textMuted, fontSize: 14 },
  imgPreview: { width: '100%', height: 140, resizeMode: 'cover' },
  imgPlaceholder: { height: 80, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
  body: { padding: 20 },
  label: { ...FONTS.semibold, color: COLORS.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11,
    color: COLORS.textMain, fontSize: 14, ...FONTS.regular, marginBottom: 14,
  },
  detailRow: { marginBottom: 14 },
  detailLabel: { ...FONTS.semibold, color: COLORS.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  detailValue: { ...FONTS.medium, color: COLORS.textMain, fontSize: 15 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: 'rgba(255,255,255,0.06)', marginRight: 6, marginBottom: 4 },
  chipActive: { backgroundColor: 'rgba(74,222,128,0.15)', borderColor: COLORS.primary },
  chipText: { ...FONTS.semibold, color: COLORS.textMuted, fontSize: 13 },
  chipTextActive: { color: COLORS.primary },
  saveBtn: { flex: 1, backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  saveBtnText: { ...FONTS.bold, color: '#0d1117', fontSize: 15 },
  cancelBtn: { flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 12, paddingVertical: 15, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  cancelBtnText: { ...FONTS.semibold, color: COLORS.textMuted, fontSize: 15 },
})
