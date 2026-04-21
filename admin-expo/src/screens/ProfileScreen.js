import React from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { COLORS, FONTS, formatPrice } from '../theme'
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from '../data/testData'

export default function ProfileScreen() {
  const totalRevenue = INITIAL_ORDERS.filter(o => o.status === 'Đã giao').reduce((s, o) => s + o.total, 0)

  const menuItems = [
    { icon: '📊', label: 'Báo cáo doanh thu', desc: 'Thống kê theo ngày/tháng' },
    { icon: '🏪', label: 'Thông tin cửa hàng', desc: 'Aether Plant Shop' },
    { icon: '🔔', label: 'Thông báo', desc: 'Quản lý cài đặt thông báo' },
    { icon: '🌙', label: 'Giao diện', desc: 'Dark mode đang bật' },
    { icon: '🔒', label: 'Bảo mật', desc: 'Đổi mật khẩu, 2FA' },
    { icon: '📞', label: 'Hỗ trợ', desc: 'Liên hệ hỗ trợ kỹ thuật' },
  ]

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false}>
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>A</Text>
        </View>
        <Text style={styles.name}>Admin</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>Quản trị viên</Text>
        </View>
        <Text style={styles.shopName}>🌿 Aether Plant Shop</Text>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{INITIAL_PRODUCTS.length}</Text>
            <Text style={styles.statLabel}>Sản phẩm</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{INITIAL_ORDERS.length}</Text>
            <Text style={styles.statLabel}>Đơn hàng</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue} numberOfLines={1}>{formatPrice(totalRevenue)}</Text>
            <Text style={styles.statLabel}>Doanh thu</Text>
          </View>
        </View>
      </View>

      {/* Menu */}
      <View style={styles.menuSection}>
        {menuItems.map((item, i) => (
          <TouchableOpacity key={i} style={styles.menuItem}>
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <View style={styles.menuText}>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuDesc}>{item.desc}</Text>
            </View>
            <Text style={{ color: COLORS.textMuted, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn}>
        <Text style={styles.logoutText}>🚪 Đăng xuất</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Aether Admin v1.0 · 2026</Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  profileCard: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20,
    padding: 20, alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: 'rgba(74,222,128,0.2)',
    marginBottom: 16,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: COLORS.primaryDark,
    justifyContent: 'center', alignItems: 'center', marginBottom: 4,
  },
  avatarText: { ...FONTS.extrabold, color: '#0d1117', fontSize: 28 },
  name: { ...FONTS.extrabold, color: COLORS.textMain, fontSize: 20 },
  roleBadge: { backgroundColor: 'rgba(74,222,128,0.15)', paddingHorizontal: 14, paddingVertical: 4, borderRadius: 20 },
  roleText: { ...FONTS.bold, color: COLORS.primary, fontSize: 13 },
  shopName: { ...FONTS.medium, color: COLORS.textMuted, fontSize: 13 },
  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    borderTopWidth: 1, borderTopColor: COLORS.border,
    marginTop: 12, paddingTop: 12, width: '100%',
  },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { ...FONTS.bold, color: COLORS.primary, fontSize: 13 },
  statLabel: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: COLORS.border },

  menuSection: { gap: 8, marginBottom: 16 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14,
    padding: 16, borderWidth: 1, borderColor: COLORS.border,
  },
  menuIcon: { fontSize: 22 },
  menuText: { flex: 1 },
  menuLabel: { ...FONTS.semibold, color: COLORS.textMain, fontSize: 14 },
  menuDesc: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 12, marginTop: 2 },

  logoutBtn: {
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.4)',
    backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', marginBottom: 12,
  },
  logoutText: { ...FONTS.bold, color: COLORS.danger, fontSize: 15 },
  version: { ...FONTS.regular, color: COLORS.textMuted, fontSize: 11, textAlign: 'center', marginBottom: 20 },
})
