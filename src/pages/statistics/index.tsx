import React, { useEffect, useState } from 'react'
import { View, Text, Button } from '@tarojs/components'
import { useStatisticsStore, useMatchStore } from '@/stores'
import CalendarHeatmap from '@/components/CalendarHeatmap'
import { HeatmapData } from '@/types'
import './index.scss'

const Statistics: React.FC = () => {
  const { 
    weeklyStats, 
    monthlyStats, 
    yearlyStats, 
    heatmapData, 
    loading, 
    loadStatistics, 
    loadHeatmapData 
  } = useStatisticsStore()
  
  const { matches } = useMatchStore()
  
  const [viewMode, setViewMode] = useState<'week' | 'month' | 'year'>('year')
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    loadStatistics(viewMode)
    if (viewMode === 'year') {
      loadHeatmapData(selectedYear)
    }
  }, [viewMode, selectedYear, loadStatistics, loadHeatmapData])

  // 生成模拟热力图数据（实际项目中从云函数获取）
  const generateMockHeatmapData = (): HeatmapData[] => {
    const data: HeatmapData[] = []
    const startDate = new Date(selectedYear, 0, 1)
    const endDate = new Date(selectedYear, 11, 31)
    
    // 基于现有比赛数据生成热力图
    matches.forEach(match => {
      const matchDate = new Date(match.date)
      if (matchDate.getFullYear() === selectedYear) {
        const dateStr = matchDate.toISOString().split('T')[0]
        const existing = data.find(d => d.date === dateStr)
        
        if (existing) {
          existing.count += 1
          existing.intensity = Math.min(existing.count / 3, 1)
        } else {
          data.push({
            date: dateStr,
            count: 1,
            intensity: 0.33
          })
        }
      }
    })
    
    return data
  }

  const mockHeatmapData = generateMockHeatmapData()

  // 计算统计数据
  const calculateStats = () => {
    const now = new Date()
    let filteredMatches = matches

    if (viewMode === 'week') {
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - now.getDay())
      filteredMatches = matches.filter(m => new Date(m.date) >= weekStart)
    } else if (viewMode === 'month') {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      filteredMatches = matches.filter(m => new Date(m.date) >= monthStart)
    } else {
      const yearStart = new Date(selectedYear, 0, 1)
      const yearEnd = new Date(selectedYear, 11, 31)
      filteredMatches = matches.filter(m => {
        const matchDate = new Date(m.date)
        return matchDate >= yearStart && matchDate <= yearEnd
      })
    }

    const totalMatches = filteredMatches.length
    const wins = filteredMatches.filter(m => m.winner === 'teamA').length
    const winRate = totalMatches > 0 ? (wins / totalMatches) * 100 : 0

    return {
      totalMatches,
      wins,
      losses: totalMatches - wins,
      winRate
    }
  }

  const stats = calculateStats()

  const handleDayClick = (date: string) => {
    const dayMatches = matches.filter(m => 
      new Date(m.date).toISOString().split('T')[0] === date
    )
    
    if (dayMatches.length > 0) {
      // 这里可以显示当天的详细比赛信息
      console.log('当天比赛:', dayMatches)
    }
  }

  const handleYearChange = (direction: 'prev' | 'next') => {
    setSelectedYear(prev => direction === 'prev' ? prev - 1 : prev + 1)
  }

  return (
    <View className="container">
      {/* 视图切换 */}
      <View className="view-switcher card">
        <View className="switcher-buttons">
          {(['week', 'month', 'year'] as const).map(mode => (
            <Button
              key={mode}
              className={`switcher-btn ${viewMode === mode ? 'active' : ''}`}
              onClick={() => setViewMode(mode)}
            >
              {mode === 'week' ? '本周' : mode === 'month' ? '本月' : '本年'}
            </Button>
          ))}
        </View>
      </View>

      {/* 统计卡片 */}
      <View className="stats-cards">
        <View className="stat-card">
          <Text className="stat-value">{stats.totalMatches}</Text>
          <Text className="stat-label">
            {viewMode === 'week' ? '本周场次' : 
             viewMode === 'month' ? '本月场次' : '本年场次'}
          </Text>
        </View>
        
        <View className="stat-card">
          <Text className="stat-value win">{stats.wins}</Text>
          <Text className="stat-label">胜场</Text>
        </View>
        
        <View className="stat-card">
          <Text className="stat-value lose">{stats.losses}</Text>
          <Text className="stat-label">负场</Text>
        </View>
        
        <View className="stat-card">
          <Text className="stat-value">{stats.winRate.toFixed(1)}%</Text>
          <Text className="stat-label">胜率</Text>
        </View>
      </View>

      {/* 年度热力图 */}
      {viewMode === 'year' && (
        <View className="heatmap-section card">
          <View className="heatmap-header">
            <Button 
              className="year-nav-btn"
              onClick={() => handleYearChange('prev')}
            >
              ‹
            </Button>
            <Text className="section-title">{selectedYear}年度活跃图</Text>
            <Button 
              className="year-nav-btn"
              onClick={() => handleYearChange('next')}
            >
              ›
            </Button>
          </View>
          
          <CalendarHeatmap
            data={mockHeatmapData}
            year={selectedYear}
            onDayClick={handleDayClick}
          />
          
          <View className="heatmap-summary">
            <Text className="summary-text">
              {selectedYear}年共打了 {stats.totalMatches} 场比赛
            </Text>
            {stats.totalMatches > 0 && (
              <Text className="summary-text">
                平均每月 {(stats.totalMatches / 12).toFixed(1)} 场
              </Text>
            )}
          </View>
        </View>
      )}

      {/* 时间分布图表 */}
      <View className="time-distribution card">
        <Text className="section-title">时间分布</Text>
        <View className="time-chart">
          {[
            { label: '上午', value: 30, color: '#34C759' },
            { label: '下午', value: 45, color: '#FF9500' },
            { label: '晚上', value: 25, color: '#007AFF' }
          ].map((item, index) => (
            <View key={index} className="time-item">
              <View className="time-info">
                <View 
                  className="time-color" 
                  style={{ backgroundColor: item.color }}
                />
                <Text className="time-label">{item.label}</Text>
              </View>
              <View className="time-bar">
                <View 
                  className="time-fill"
                  style={{ 
                    width: `${item.value}%`,
                    backgroundColor: item.color 
                  }}
                />
              </View>
              <Text className="time-value">{item.value}%</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 成就展示 */}
      <View className="achievements card">
        <Text className="section-title">成就徽章</Text>
        <View className="achievement-grid">
          <View className="achievement-item">
            <View className="achievement-icon">🏆</View>
            <Text className="achievement-name">连胜达人</Text>
            <Text className="achievement-desc">连续胜利5场</Text>
          </View>
          
          <View className="achievement-item">
            <View className="achievement-icon">📅</View>
            <Text className="achievement-name">坚持不懈</Text>
            <Text className="achievement-desc">连续打球7天</Text>
          </View>
          
          <View className="achievement-item locked">
            <View className="achievement-icon">🎯</View>
            <Text className="achievement-name">百场里程碑</Text>
            <Text className="achievement-desc">完成100场比赛</Text>
          </View>
          
          <View className="achievement-item locked">
            <View className="achievement-icon">⚡</View>
            <Text className="achievement-name">闪电战士</Text>
            <Text className="achievement-desc">30分钟内获胜</Text>
          </View>
        </View>
      </View>

      {/* 分享按钮 */}
      <View className="share-section">
        <Button className="btn btn-primary share-btn">
          📊 分享我的战绩
        </Button>
      </View>
    </View>
  )
}

export default Statistics