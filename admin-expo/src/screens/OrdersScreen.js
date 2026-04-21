import React, { useState } from 'react'
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ScrollView, Modal,
} from 'react-native'
import { COLORS, FONTS, formatPrice } from '../theme'
import { INITIAL_ORDERS } from '../data/testData'

const STATUS_CONFIG = {
  'Đang xử lý': { color: COLORS.warning, bg: COLORS.warningBg, emoji: '⏳' },
  'Đang giao': { color: COLORS.info, bg: COLORS.infoBg, emoji: '🚚' },
  'Đã giao': { color: COLORS.success, bg: COLORS.successBg, emoji: '✅' },
  'Đã hủy': { color: COLORS.danger, bg: COLORS.dangerBg, emoji: '❌' },
}
const ALL_STATUSES = ['Tất cả', 'Đang xử lý', 'Đang giao', 'Đã giao', 'Đã hủy']

export default function OrdersScreen() {
  const [orders, setOrders] = useState(INITIAL_ORDERS)
  const [filter, setFilter] = useState('Tất cả')
  const [selected, setSelected] = useState(null)

  const filtered = orders.filter(o => filter === 'Tất cả' || o.status === filter)

  const updateStatus = (id, newStatus) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o))
    if (selected?.id === id) setSelected(prev => ({ ...prev, status: newStatus }))
  }

  const counts = ALL_STATUSES.slice(1).reduce((acc, s) => {
    acc[s] = orders.filter(o => o.status === s).length; return acc
  }, {})

  const renderOrder = ({ item }) => {
    const cfg = STATUS_CONFIG[item.status] || { color: COLORS.textMuted, bg: COLORS.surface, emoji: '·' }
    return (
      <TouchableOpacity style={[styles.card, { borderLeftColor: cfg.color }]} onPress={() => setSelected(item)}>
        <View style={styles.cardTop}>
          <Text style={styles.orderId}>{item.id}</Text>
          <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
            <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.emoji} {item.status}</Text>
          </View>
        </View>
        <Text style={styles.customer}>👤 {item.customer}</Text>
        <Text style={styles.items} numberOfLines={1}>{item.items}</Text>
        <View style={styles.cardBottom}>
          <Text style={styles.total}>{formatPrice(item.total)}</Text>
          <Text style={styles.time}>{item.time}</Text>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.container}>
      {/* Summary */}
      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={styles.summaryRow} contentContainerStyle={{ paddingRight: 16 }}>
        {ALL_STATUSES.slice(1).map(s => {
          const cfg = STATUS_CONFIG[s]
          return (
            <View key={s} style={[styles.sumCard, { backgroundColor: cfg.bg, borderColor: cfg.color + '40' }]}>
              <Text style={{ fontSize: 22 }}>{cfg.emoji}</Text>
              <Text style={[styles.sumCount, { color: cfg.color }]}>{counts[s]}</Text>
              <Text style={styles.sumLabel}>{s}</Text>
            </View>
          )
        })}
      </ScrollView>

      {/* Filter Chips */}
      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={styles.chipsRow} contentContainerStyle={{ paddingRight: 16 }}>
        {ALL_STATUSES.map(s => (
          <TouchableOpacity key={s} style={[styles.chip, filter === s && styles.chipActive]} onPress={() => setFilter(s)}>
            <Text style={[styles.chipText, filter === s && styles.chipTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        renderItem={renderOrder}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 12, paddingTop: 4 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 40 }}>📭</Text>
            <Text style={styles.emptyTitle}>Không có đơn hàng</Text>
          </View>
        }
      />

      {/* Order Detail Modal */}
      <Modal visible={!!selected} animationType="slide" transparent={true} onRequestClose={() => setSelected(null)}>
        <View style={mStyles.overlay}>
          <View style={mStyles.sheet}>
            <View style={mStyles.handle} />
            <View style={mStyles.header}>
              <Text style={mStyles.title}>📋 {selected?.id}</Text>
              <TouchableOpacity style={mStyles.closeBtn} onPress={() => setSelected(null)}>
                <Text style={mStyles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
            {selected && (
              <ScrollView style={{ padding: 20 }}>
                {[
                  ['Khách hàng', selected.customer],
                  ['Địa chỉ', selected.address],
                  ['Sản phẩm', selected.items],
                  ['Tổng tiền', formatPrice(selected.total)],
                  ['Thời gian', selected.time],
                ].map(([label, value]) => (
                  <View key={label} style={mStyles.row}>
                    <Text style={mStyles.rowLabel}>{label}</Text>
                    <Text style={mStyles.rowValue}>{value}</Text>
                  </View>
                ))}

                <Text style={mStyles.sectionLabel}>Cập nhật trạng thái</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                  {ALL_STATUSES.slice(1).map(s => {
                    const cfg = STATUS_CONFIG[s]
                    const isActive = selected.status === s
                    return (
                      <TouchableOpacity
                        key={s}
                        style={[mStyles.statusBtn, { borderColor: cfg.color, backgroundColor: isActive ? cfg.bg : 'transparent' }]}
                        onPress={() => updateStatus(selected.id, s)}
                      >
                        <Text style={[mStyles.statusBtnText, { color: isActive ? cfg.color : COLORS.textMuted }]}>
                          {cfg.emoji} {s}
                        </Text>
                      </TouchableOpacity>
                    )
                  })}
                </View>

                <TouchableOpacity style={mStyles.doneBtn} onPress={() => setSelected(null)}>
                  <Text style={mStyles.doneBtnText}>Xong</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  summaryRow: { paddingLeft: 12, paddingVertical: 12 },
  sumCard: {
    width: 100, padding: 12, borderRadius: 14, marginRight: 10,
    alignItems: 'center', gap: 4, borderWidth: 1,
  },
  sumCount: { ...FONTS.extrabold, fontSize: 20 },
  sumLabel: { ...FONTS.semibold, color: COLORS.textMuted, fontSize: 10, textAlign: 'center' },
  chipsRow: { paddingLeft: 12, marginBottom: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, marginRight: 8, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: 'rgba(74,222,128,0.15)', borderColor: COLORS.primary },
  chipText: { ...FONTS.semibold, color: COLORS.textMuted, fontSize: 13 },
  chipTextActive: { color: COLORS.primary },
  card: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 14, marginBottom: 10, borderLeftWidth: 3 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  orderId: { ...FONTS.bold, color: COLORS.textMain, fontSize: 14 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { ...FONTS.bold, fontSize: 11 },
  customer: { ...FONTS.medium, color: COLORS.textSub, fontSize: 13, marginBottom: 2 },
  items: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 12, marginBottom: 6 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  total: { ...FONTS.bold, color: COLORS.primary, fontSize: 14 },
  time: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 11 },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyTitle: { ...FONTS.bold, color: COLORS.textSub, fontSize: 16 },
})
const mStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#161b22', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%', borderWidth: 1, borderColor: COLORS.border, borderBottomWidth: 0 },
  handle: { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 6 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { ...FONTS.bold, color: COLORS.textMain, fontSize: 16 },
  closeBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.08)', justifyContent: 'center', alignItems: 'center' },
  closeText: { ...FONTS.semibold, color: COLORS.textMuted, fontSize: 14 },
  row: { marginBottom: 14 },
  rowLabel: { ...FONTS.semibold, color: COLORS.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  rowValue: { ...FONTS.medium, color: COLORS.textMain, fontSize: 15 },
  sectionLabel: { ...FONTS.bold, color: COLORS.textMain, fontSize: 14, marginBottom: 10, marginTop: 6 },
  statusBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  statusBtnText: { ...FONTS.semibold, fontSize: 13 },
  doneBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginBottom: 20 },
  doneBtnText: { ...FONTS.bold, color: '#0d1117', fontSize: 15 },
})
