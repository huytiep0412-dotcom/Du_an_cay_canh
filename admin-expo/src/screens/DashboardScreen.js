import React, { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  Image, StyleSheet, Dimensions,
} from 'react-native'
import { COLORS, FONTS, formatPrice } from '../theme'
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from '../data/testData'

const { width } = Dimensions.get('window')

export default function DashboardScreen({ navigation }) {
  const totalRevenue = INITIAL_ORDERS
    .filter(o => o.status === 'Đã giao')
    .reduce((sum, o) => sum + o.total, 0)
  const pendingOrders = INITIAL_ORDERS.filter(
    o => o.status === 'Đang xử lý' || o.status === 'Đang giao'
  ).length
  const totalProducts = INITIAL_PRODUCTS.length
  const outOfStock = INITIAL_PRODUCTS.filter(p => p.Quantity === 0).length

  const stats = [
    { title: 'Doanh thu', value: formatPrice(totalRevenue), sub: '+12.5%', color: COLORS.success, emoji: '💰' },
    { title: 'Đơn chờ', value: String(pendingOrders), sub: 'đơn', color: COLORS.warning, emoji: '⏳' },
    { title: 'Sản phẩm', value: String(totalProducts), sub: 'loại', color: COLORS.info, emoji: '🌿' },
    { title: 'Hết hàng', value: String(outOfStock), sub: 'cần nhập', color: COLORS.danger, emoji: '⚠️' },
  ]

  const STATUS_CONFIG = {
    'Đang xử lý': { color: COLORS.warning, bg: COLORS.warningBg },
    'Đang giao': { color: COLORS.info, bg: COLORS.infoBg },
    'Đã giao': { color: COLORS.success, bg: COLORS.successBg },
    'Đã hủy': { color: COLORS.danger, bg: COLORS.dangerBg },
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Xin chào 👋</Text>
          <Text style={styles.shopName}>🌿 Aether Plant Shop</Text>
        </View>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>A</Text>
        </View>
      </View>

      {/* Stats */}
      <Text style={styles.sectionTitle}>Hôm nay</Text>
      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={styles.statsRow}>
        {stats.map((s, i) => (
          <View key={i} style={[styles.statCard, { borderLeftColor: s.color }]}>
            <Text style={styles.statEmoji}>{s.emoji}</Text>
            <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statTitle}>{s.title}</Text>
            <Text style={[styles.statSub, { color: s.color }]}>{s.sub}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Top Products */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>🌿 Sản phẩm nổi bật</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Cây cảnh')}>
          <Text style={styles.seeAll}>Xem tất cả</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={styles.statsRow}>
        {INITIAL_PRODUCTS.slice(0, 6).map(p => (
          <View key={p.id} style={styles.productMini}>
            <Image source={{ uri: p.PathImage }} style={styles.productMiniImg} />
            <Text style={styles.productMiniName} numberOfLines={2}>{p.ProductName}</Text>
            <Text style={styles.productMiniPrice}>{formatPrice(p.Price)}</Text>
            <Text style={[
              styles.productMiniStock,
              p.Quantity === 0 && { color: COLORS.danger },
              p.Quantity > 0 && p.Quantity < 20 && { color: COLORS.warning },
            ]}>
              {p.Quantity === 0 ? 'Hết hàng' : `${p.Quantity} ${p.Unit}`}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Recent Orders */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>📦 Đơn hàng gần đây</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Đơn hàng')}>
          <Text style={styles.seeAll}>Xem tất cả</Text>
        </TouchableOpacity>
      </View>
      {INITIAL_ORDERS.slice(0, 4).map((order, i) => {
        const cfg = STATUS_CONFIG[order.status] || { color: COLORS.textMuted, bg: COLORS.surface }
        return (
          <View key={i} style={[styles.orderCard, { borderLeftColor: cfg.color }]}>
            <View style={styles.orderCardTop}>
              <Text style={styles.orderId}>{order.id}</Text>
              <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
                <Text style={[styles.statusText, { color: cfg.color }]}>{order.status}</Text>
              </View>
            </View>
            <Text style={styles.orderCustomer}>{order.customer}</Text>
            <Text style={styles.orderItems} numberOfLines={1}>{order.items}</Text>
            <View style={styles.orderCardBottom}>
              <Text style={styles.orderTotal}>{formatPrice(order.total)}</Text>
              <Text style={styles.orderTime}>{order.time}</Text>
            </View>
          </View>
        )
      })}

      <View style={{ height: 20 }} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 16 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingTop: 16, paddingBottom: 16,
  },
  greeting: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 13 },
  shopName: { ...FONTS.bold, color: COLORS.textMain, fontSize: 18, marginTop: 2 },
  avatarCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primaryDark,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { ...FONTS.bold, color: '#0d1117', fontSize: 18 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { ...FONTS.bold, color: COLORS.textMain, fontSize: 16, marginBottom: 10, marginTop: 6 },
  seeAll: { ...FONTS.semibold, color: COLORS.primary, fontSize: 13 },

  statsRow: { marginLeft: -4 },
  statCard: {
    width: 130, marginHorizontal: 6, padding: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16, borderLeftWidth: 3,
    marginBottom: 8,
  },
  statEmoji: { fontSize: 22, marginBottom: 6 },
  statValue: { ...FONTS.extrabold, fontSize: 18 },
  statTitle: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  statSub: { ...FONTS.semibold, fontSize: 11, marginTop: 4 },

  productMini: {
    width: 130, marginHorizontal: 6, marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14, overflow: 'hidden',
  },
  productMiniImg: { width: '100%', height: 90, resizeMode: 'cover' },
  productMiniName: { ...FONTS.semibold, color: COLORS.textMain, fontSize: 12, padding: 8, paddingBottom: 2 },
  productMiniPrice: { ...FONTS.bold, color: COLORS.accent, fontSize: 12, paddingHorizontal: 8 },
  productMiniStock: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 11, padding: 8, paddingTop: 2 },

  orderCard: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14,
    padding: 14, marginBottom: 10, borderLeftWidth: 3,
  },
  orderCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  orderId: { ...FONTS.bold, color: COLORS.textMain, fontSize: 14 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  statusText: { ...FONTS.bold, fontSize: 11 },
  orderCustomer: { ...FONTS.medium, color: COLORS.textSub, fontSize: 13, marginBottom: 2 },
  orderItems: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 12, marginBottom: 6 },
  orderCardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderTotal: { ...FONTS.bold, color: COLORS.primary, fontSize: 14 },
  orderTime: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 11 },
})
