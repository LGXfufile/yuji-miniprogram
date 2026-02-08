import React, { useEffect } from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import { useUserStore, useMatchStore } from '@/stores'
import { navigateTo } from '@tarojs/taro'
import './index.scss'

const Index: React.FC = () => {
  const { user, isLoggedIn, login, loading } = useUserStore()
  const { matches, loadMatches } = useMatchStore()

  useEffect(() => {
    if (isLoggedIn) {
      loadMatches()
    }
  }, [isLoggedIn, loadMatches])

  const handleLogin = async () => {
    await login()
  }

  const handleQuickRecord = () => {
    navigateTo({ url: '/pages/record/index' })
  }

  const handleViewStats = () => {
    navigateTo({ url: '/pages/statistics/index' })
  }

  if (!isLoggedIn) {
    return (
      <View className="login-container">
        <View className="login-content">
          <Image 
            className="logo" 
            src="/assets/images/logo.png" 
            mode="aspectFit"
          />
          <Text className="app-name">羽迹</Text>
          <Text className="app-desc">记录每一次挥拍，见证每一次进步</Text>
          
          <Button 
            className="btn btn-primary login-btn"
            onClick={handleLogin}
            loading={loading}
          >
            {loading ? '登录中...' : '微信登录'}
          </Button>
        </View>
      </View>
    )
  }

  const recentMatches = matches.slice(0, 3)
  const todayMatches = matches.filter(match => {
    const today = new Date()
    const matchDate = new Date(match.date)
    return matchDate.toDateString() === today.toDateString()
  })

  return (
    <View className="container">
      {/* 用户信息卡片 */}
      <View className="user-card card">
        <View className="user-info">
          <Image 
            className="avatar" 
            src={user?.avatarUrl || '/assets/images/default-avatar.png'}
            mode="aspectFill"
          />
          <View className="user-details">
            <Text className="username">{user?.nickname}</Text>
            <Text className="user-level">技术等级: Lv.{user?.level || 1}</Text>
          </View>
        </View>
        
        <View className="stats-preview">
          <View className="stat-item">
            <Text className="stat-value">{user?.stats?.totalMatches || 0}</Text>
            <Text className="stat-label">总场次</Text>
          </View>
          <View className="stat-item">
            <Text className="stat-value">{((user?.stats?.winRate || 0) * 100).toFixed(1)}%</Text>
            <Text className="stat-label">胜率</Text>
          </View>
          <View className="stat-item">
            <Text className="stat-value">{user?.stats?.currentStreak || 0}</Text>
            <Text className="stat-label">连胜</Text>
          </View>
        </View>
      </View>

      {/* 今日统计 */}
      <View className="today-stats card">
        <Text className="section-title">今日战绩</Text>
        {todayMatches.length > 0 ? (
          <View className="today-summary">
            <Text className="today-count">已完成 {todayMatches.length} 场比赛</Text>
            <Text className="today-wins">
              胜 {todayMatches.filter(m => m.winner === 'teamA').length} 场
            </Text>
          </View>
        ) : (
          <View className="empty-today">
            <Text className="empty-text">今天还没有比赛记录</Text>
            <Button 
              className="btn btn-primary"
              onClick={handleQuickRecord}
            >
              立即记录
            </Button>
          </View>
        )}
      </View>

      {/* 快捷操作 */}
      <View className="quick-actions card">
        <Text className="section-title">快捷操作</Text>
        <View className="action-grid">
          <View className="action-item" onClick={handleQuickRecord}>
            <View className="action-icon">🏸</View>
            <Text className="action-text">记录比赛</Text>
          </View>
          <View className="action-item" onClick={handleViewStats}>
            <View className="action-icon">📊</View>
            <Text className="action-text">查看数据</Text>
          </View>
          <View className="action-item">
            <View className="action-icon">🎯</View>
            <Text className="action-text">设置目标</Text>
          </View>
          <View className="action-item">
            <View className="action-icon">📷</View>
            <Text className="action-text">分享战绩</Text>
          </View>
        </View>
      </View>

      {/* 最近比赛 */}
      {recentMatches.length > 0 && (
        <View className="recent-matches card">
          <Text className="section-title">最近比赛</Text>
          <View className="matches-list">
            {recentMatches.map((match) => (
              <View key={match._id} className="match-item">
                <View className="match-info">
                  <Text className="match-type">
                    {match.type === 'singles' ? '单打' : 
                     match.type === 'doubles' ? '双打' : '混双'}
                  </Text>
                  <Text className="match-venue">{match.venue}</Text>
                  <Text className="match-date">
                    {new Date(match.date).toLocaleDateString()}
                  </Text>
                </View>
                <View className="match-score">
                  <Text className={`score ${match.winner === 'teamA' ? 'win' : 'lose'}`}>
                    {match.score.teamA} : {match.score.teamB}
                  </Text>
                  <Text className="result">
                    {match.winner === 'teamA' ? '胜' : '负'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  )
}

export default Index