const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 保存比赛记录云函数
exports.main = async (event, context) => {
  const { match } = event
  const { OPENID } = cloud.getWXContext()

  try {
    // 添加创建者信息和时间戳
    const matchData = {
      ...match,
      createdBy: OPENID,
      createdAt: new Date(),
      _openid: OPENID
    }

    // 保存比赛记录
    const result = await db.collection('matches').add({
      data: matchData
    })

    // 更新用户统计数据
    await updateUserStats(OPENID, matchData)

    // 创建统计快照
    await createStatisticsSnapshot(OPENID)

    return {
      success: true,
      match: {
        _id: result._id,
        ...matchData
      }
    }
  } catch (error) {
    console.error('保存比赛记录失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// 更新用户统计数据
async function updateUserStats(openid, match) {
  try {
    // 获取用户当前统计
    const userResult = await db.collection('users').where({
      _openid: openid
    }).get()

    if (userResult.data.length === 0) {
      throw new Error('用户不存在')
    }

    const user = userResult.data[0]
    const currentStats = user.stats || {}

    // 计算新的统计数据
    const isWin = match.winner === 'teamA' // 假设teamA是当前用户
    const newTotalMatches = (currentStats.totalMatches || 0) + 1
    const newTotalWins = (currentStats.totalWins || 0) + (isWin ? 1 : 0)
    const newWinRate = newTotalWins / newTotalMatches

    // 计算连胜/连败
    let newCurrentStreak = currentStats.currentStreak || 0
    if (isWin) {
      newCurrentStreak = newCurrentStreak >= 0 ? newCurrentStreak + 1 : 1
    } else {
      newCurrentStreak = newCurrentStreak <= 0 ? newCurrentStreak - 1 : -1
    }

    const newBestStreak = Math.max(currentStats.bestStreak || 0, Math.abs(newCurrentStreak))

    // 更新用户统计
    await db.collection('users').doc(user._id).update({
      data: {
        'stats.totalMatches': newTotalMatches,
        'stats.totalWins': newTotalWins,
        'stats.winRate': newWinRate,
        'stats.currentStreak': newCurrentStreak,
        'stats.bestStreak': newBestStreak,
        updatedAt: new Date()
      }
    })

    return true
  } catch (error) {
    console.error('更新用户统计失败:', error)
    throw error
  }
}

// 创建统计快照
async function createStatisticsSnapshot(openid) {
  try {
    const today = new Date()
    const dateStr = today.toISOString().split('T')[0]

    // 获取今日比赛记录
    const todayMatches = await db.collection('matches').where({
      _openid: openid,
      date: db.command.gte(new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    }).get()

    // 获取本周比赛记录
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay())
    const weekMatches = await db.collection('matches').where({
      _openid: openid,
      date: db.command.gte(weekStart)
    }).get()

    // 获取本月比赛记录
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    const monthMatches = await db.collection('matches').where({
      _openid: openid,
      date: db.command.gte(monthStart)
    }).get()

    // 创建或更新今日快照
    const snapshotData = {
      userId: openid,
      period: 'daily',
      date: today,
      data: {
        frequency: {
          daily: todayMatches.data.length > 0,
          weeklyCount: weekMatches.data.length,
          monthlyCount: monthMatches.data.length,
          yearlyCount: 0 // 可以后续计算
        },
        winLoss: {
          total: todayMatches.data.length,
          wins: todayMatches.data.filter(m => m.winner === 'teamA').length,
          losses: todayMatches.data.filter(m => m.winner === 'teamB').length,
          winRate: todayMatches.data.length > 0 ? 
            todayMatches.data.filter(m => m.winner === 'teamA').length / todayMatches.data.length : 0
        },
        partners: [], // 可以后续扩展
        timeDistribution: calculateTimeDistribution(todayMatches.data)
      },
      createdAt: new Date()
    }

    // 检查是否已存在今日快照
    const existingSnapshot = await db.collection('statistics_snapshots').where({
      userId: openid,
      period: 'daily',
      date: db.command.gte(new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    }).get()

    if (existingSnapshot.data.length > 0) {
      // 更新现有快照
      await db.collection('statistics_snapshots').doc(existingSnapshot.data[0]._id).update({
        data: snapshotData
      })
    } else {
      // 创建新快照
      await db.collection('statistics_snapshots').add({
        data: snapshotData
      })
    }

    return true
  } catch (error) {
    console.error('创建统计快照失败:', error)
    throw error
  }
}

// 计算时间分布
function calculateTimeDistribution(matches) {
  const distribution = {
    morning: 0,   // 6-12点
    afternoon: 0, // 12-18点
    evening: 0    // 18-24点
  }

  matches.forEach(match => {
    const hour = new Date(match.date).getHours()
    if (hour >= 6 && hour < 12) {
      distribution.morning++
    } else if (hour >= 12 && hour < 18) {
      distribution.afternoon++
    } else {
      distribution.evening++
    }
  })

  return distribution
}