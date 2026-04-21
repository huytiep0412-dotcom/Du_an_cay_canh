import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { StatusBar } from 'expo-status-bar'
import { Text, View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import DashboardScreen from './src/screens/DashboardScreen'
import ProductsScreen from './src/screens/ProductsScreen'
import OrdersScreen from './src/screens/OrdersScreen'
import ProfileScreen from './src/screens/ProfileScreen'
import { COLORS } from './src/theme'

const Tab = createBottomTabNavigator()

const TabIcon = ({ emoji, label, focused }) => (
  <View style={{ alignItems: 'center', gap: 2 }}>
    <Text style={{ fontSize: focused ? 24 : 20, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
    {focused && <Text style={{ fontSize: 9, color: COLORS.primary, fontWeight: '700' }}>{label}</Text>}
  </View>
)

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <Tab.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: COLORS.bg, shadowColor: 'transparent', elevation: 0 },
            headerTintColor: COLORS.textMain,
            headerTitleStyle: { fontWeight: '700', fontSize: 18 },
            tabBarStyle: {
              backgroundColor: '#161b22',
              borderTopColor: COLORS.border,
              borderTopWidth: 1,
              paddingBottom: 6,
              paddingTop: 8,
              height: 64,
            },
            tabBarShowLabel: false,
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textMuted,
          }}
        >
          <Tab.Screen
            name="Tổng quan"
            component={DashboardScreen}
            options={{
              tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Tổng quan" focused={focused} />,
              headerTitle: '🌿 Aether Admin',
            }}
          />
          <Tab.Screen
            name="Cây cảnh"
            component={ProductsScreen}
            options={{
              tabBarIcon: ({ focused }) => <TabIcon emoji="🌱" label="Cây" focused={focused} />,
              headerTitle: 'Quản lý cây',
            }}
          />
          <Tab.Screen
            name="Đơn hàng"
            component={OrdersScreen}
            options={{
              tabBarIcon: ({ focused }) => <TabIcon emoji="📦" label="Đơn hàng" focused={focused} />,
              headerTitle: 'Đơn hàng',
            }}
          />
          <Tab.Screen
            name="Hồ sơ"
            component={ProfileScreen}
            options={{
              tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Hồ sơ" focused={focused} />,
              headerTitle: 'Hồ sơ Admin',
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  )
}
