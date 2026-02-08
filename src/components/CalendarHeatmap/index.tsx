import React from 'react'
import { View, Text } from '@tarojs/components'
import { HeatmapData } from '@/types'
import './index.scss'

interface HeatmapProps {
  data: HeatmapData[]
  year: number
  onDayClick?: (date: string) => void
}

const CalendarHeatmap: React.FC<HeatmapProps> = ({ data, year, onDayClick }) => {
  // 生成一年的日期网格
  const generateYearGrid = () => {
    const startDate = new Date(year, 0, 1)
    const endDate = new Date(year, 11, 31)
    const days: Date[] = []
    
    // 找到第一周的开始日期（周日）
    const firstDay = new Date(startDate)
    const dayOfWeek = firstDay.getDay()
    firstDay.setDate(firstDay.getDate() - dayOfWeek)
    
    // 生成所有日期
    const current = new Date(firstDay)
    while (current <= endDate || current.getDay() !== 0) {
      days.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }
    
    return days
  }

  // 获取日期对应的数据
  const getDataForDate = (date: Date): HeatmapData | null => {
    const dateStr = date.toISOString().split('T')[0]
    return data.find(d => d.date === dateStr) || null
  }

  // 获取强度对应的CSS类
  const getIntensityClass = (intensity: number): string => {
    if (intensity === 0) return 'intensity-0'
    if (intensity <= 0.25) return 'intensity-1'
    if (intensity <= 0.5) return 'intensity-2'
    if (intensity <= 0.75) return 'intensity-3'
    return 'intensity-4'
  }

  // 处理日期点击
  const handleDayClick = (date: Date) => {
    if (onDayClick) {
      const dateStr = date.toISOString().split('T')[0]
      onDayClick(dateStr)
    }
  }

  const days = generateYearGrid()
  const weeks = []
  
  // 将日期按周分组
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7))
  }

  const monthLabels = [
    '1月', '2月', '3月', '4月', '5月', '6月',
    '7月', '8月', '9月', '10月', '11月', '12月'
  ]

  const weekLabels = ['日', '一', '二', '三', '四', '五', '六']

  return (
    <View className="heatmap-container">
      {/* 月份标签 */}
      <View className="month-labels">
        {monthLabels.map((month, index) => (
          <Text key={index} className="month-label">
            {month}
          </Text>
        ))}
      </View>

      <View className="heatmap-content">
        {/* 星期标签 */}
        <View className="week-labels">
          {weekLabels.map((day, index) => (
            <Text key={index} className="week-label">
              {day}
            </Text>
          ))}
        </View>

        {/* 热力图网格 */}
        <View className="heatmap-grid">
          {weeks.map((week, weekIndex) => (
            <View key={weekIndex} className="week-column">
              {week.map((date, dayIndex) => {
                const dayData = getDataForDate(date)
                const isCurrentYear = date.getFullYear() === year
                const intensity = dayData?.intensity || 0
                
                return (
                  <View
                    key={dayIndex}
                    className={`day-cell ${getIntensityClass(intensity)} ${!isCurrentYear ? 'other-month' : ''}`}
                    onClick={() => handleDayClick(date)}
                  >
                    {dayData && dayData.count > 0 && (
                      <Text className="day-count">{dayData.count}</Text>
                    )}
                  </View>
                )
              })}
            </View>
          ))}
        </View>
      </View>

      {/* 图例 */}
      <View className="heatmap-legend">
        <Text className="legend-label">少</Text>
        <View className="legend-colors">
          {[0, 1, 2, 3, 4].map(level => (
            <View
              key={level}
              className={`legend-color intensity-${level}`}
            />
          ))}
        </View>
        <Text className="legend-label">多</Text>
      </View>
    </View>
  )
}

export default CalendarHeatmap