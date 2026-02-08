import React from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import { useUserStore } from '@/stores'
import { navigateTo, showModal } from '@tarojs/taro'
import './index.scss'

const Profile: React.FC = () => {
  const { user, logout } = useUserStore()

  const handleLogout = () => {
    showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          logout()
        }
      }
    })
  }

  const handleEditProfile = () => {
    navigateTo({ url: '/pages/profile/edit' })
  }

  const menuItems = [
    { icon: '🎯', title: '我的目标', desc: '设置周/月目标', action: () => {} },
    { icon: '🏸', title: '我的装备', desc: '管理球拍装备', action: () => {} },
    { icon: '📊', title: '数据导出', desc: '导出比赛数据', action: () => {} },
    { icon: '⚙️', title: '设置', desc: '个人偏好设置', action: () => {} },
    { icon: '❓', title: '帮助反馈', desc: '使用帮助和反馈', action: () => {} },
    { icon: 'ℹ️', title: '关于羽迹', desc: '版本信息', action: () => {} }
  ]

  if (!user) {
    return (
      <View className="container">
        <View className="empty">
          <Text className="empty-text">请先登录</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="container">
      {/* 用户信息卡片 */}
      <View className="profile-header card">
        <View className="user-info">
          <Image 
            className="avatar-large" 
            src={user.avatarUrl || '/assets/images/default-avatar.png'}
            mode="aspectFill"
          />
          <View className="user-details">
            <Text className="username-large">{user.nickname}</Text>
            <Text className="user-level-large">技术等级: Lv.{user.level || 1}</Text>
            <Button 
              className="edit-profile-btn"
              onClick={handleEditProfile}
            >
              编辑资料
            </Button>
          </View>
        </View>
        
        {/* 成就展示 */}
        <View className="achievements-preview">
          <View className="achievement-badge">
            <Text className="badge-icon">🏆</Text>
            <Text className="badge-text">连胜达人</Text>
          </View>
          <View className="achievement-badge">
            <Text className="badge-icon">📅</Text>
            <Text className="badge-text">坚持不懈</Text>
          </View>
          <View className="achievement-badge more">
            <Text className="badge-text">+3</Text>
          </View>
        </View>
      </View>

      {/* 数据概览 */}
      <View className="stats-overview card">
        <Text className="section-title">数据概览</Text>
        <View className="stats-grid">
          <View className="stat-item">
            <Text className="stat-number">{user.stats?.totalMatches || 0}</Text>
            <Text className="stat-text">总场次</Text>
          </View>
          <View className="stat-item">
            <Text className="stat-number">{((user.stats?.winRate || 0) * 100).toFixed(1)}%</Text>
            <Text className="stat-text">胜率</Text>
          </View>
          <View className="stat-item">
            <Text className="stat-number">{user.stats?.bestStreak || 0}</Text>
            <Text className="stat-text">最长连胜</Text>
          </View>
          <View className="stat-item">
            <Text className="stat-number">{user.stats?.currentStreak || 0}</Text>
            <Text className="stat-text">当前连胜</Text>
          </View>
        </View>
      </View>

      {/* 功能菜单 */}
      <View className="menu-section card">
        <View className="menu-list">
          {menuItems.map((item, index) => (
            <View 
              key={index} 
              className="menu-item"
              onClick={item.action}
            >
              <View className="menu-icon">{item.icon}</View>
              <View className="menu-content">
                <Text className="menu-title">{item.title}</Text>
                <Text className="menu-desc">{item.desc}</Text>
              </View>
              <View className="menu-arrow">›</View>
            </View>
          ))}
        </View>
      </View>

      {/* 退出登录 */}
      <View className="logout-section">
        <Button 
          className="logout-btn"
          onClick={handleLogout}
        >
          退出登录
        </Button>
      </View>

      {/* 版本信息 */}
      <View className="version-info">
        <Text className="version-text">羽迹 v1.0.0</Text>
        <Text className="copyright-text">© 2026 羽迹团队</Text>
      </View>
    </View>
  )
}

export default Profile