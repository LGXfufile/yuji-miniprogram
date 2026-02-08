const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 获取统计数据云函数
exports.main = async (event, context) => {
  const { period } = event // 'week' | 'month' | 'year'
  const { OPENID } = cloud.getWXContext()

  try {
    const now = new Date()
    let startDate

    // 根据周期确定开始日期
    switch (period) {
      case 'week':
        startDate = new Date(now)
        startDate.setDate(now.getDate() - now.getDay()) // 本周一
        startDate.setHours(0, 0, 0, 0)
        break
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1)
        break
      default:
        throw new Error('无效的统计周期')
    }

    // 获取指定时间段的比赛记录
    const matches = await db.collection('matches')
      .where({
        _openid: OPENID,
        date: db.command.gte(startDate)
      })
      .orderBy('date', 'desc')
      .get()

    // 计算统计数据
    const statistics = calculateStatistics(matches.data, period, now)

    return {
      success: true,
      statistics
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// 计算统计数据
function calculateStatistics(matches, period, currentDate) {
  const totalMatches = matches.length
  const wins = matches.filter(m => m.winner === 'teamA').length
  const losses = totalMatches - wins
  const winRate = totalMatches > 0 ? (wins / totalMatches) * 100 : 0

  // 计算时间分布
  const timeDistribution = {
    morning: 0,
    afternoon: 0,
    evening: 0
  }

  matches.forEach(match => {
    const hour = new Date(match.date).getHours()
    if (hour >= 6 && hour < 12) {
      timeDistribution.morning++
    } else if (hour >= 12 && hour < 18) {
      timeDistribution.afternoon++
    } else {
      timeDistribution.evening++
    }
  })

  // 计算日期分布（用于热力图等）
  const dateDistribution = {}
  matches.forEach(match => {
    const dateStr = new Date(match.date).toISOString().split('T')[0]
    dateDistribution[dateStr] = (dateDistribution[dateStr] || 0) + 1
  })

  // 计算连胜情况
  let currentStreak = 0
  let maxStreak = 0
  let tempStreak = 0

  // 按时间排序计算连胜
  const sortedMatches = matches.sort((a, b) => new Date(b.date) - new Date(a.date))
  
  for (let i = 0; i < sortedMatches.length; i++) {
    const isWin = sortedMatches[i].winner === 'teamA'
    
    if (i === 0) {
      currentStreak = isWin ? 1 : -1
      tempStreak = currentStreak
    } else {
      const prevWin = sortedMatches[i - 1].winner === 'teamA'
      if (isWin === prevWin) {
        tempStreak = isWin ? tempStreak + 1 : tempStreak - 1
      } else {
        tempStreak = isWin ? 1 : -1
      }
    }
    
    maxStreak = Math.max(maxStreak, Math.abs(tempStreak))
  }

  // 计算场地分布
  const venueDistribution = {}
  matches.forEach(match => {
    venueDistribution[match.venue] = (venueDistribution[match.venue] || 0) + 1
  })

  // 计算比赛类型分布
  const typeDistribution = {
    singles: matches.filter(m => m.type === 'singles').length,
    doubles: matches.filter(m => m.type === 'doubles').length,
    mixed: matches.filter(m => m.type === 'mixed').length
  }

  return {
    period,
    totalMatches,
    wins,
    losses,
    winRate,
    currentStreak,
    maxStreak,
    timeDistribution,
    dateDistribution,
    venueDistribution,
    typeDistribution,
    averageMatchDuration: totalMatches > 0 ? 
      matches.reduce((sum, m) => sum + (m.duration || 0), 0) / totalMatches : 0,
    lastMatchDate: matches.length > 0 ? matches[0].date : null,
    calculatedAt: new Date()
  }
}