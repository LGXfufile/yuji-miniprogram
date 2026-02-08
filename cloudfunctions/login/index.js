const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 用户登录云函数
exports.main = async (event, context) => {
  const { code, userInfo } = event
  const { OPENID } = cloud.getWXContext()

  try {
    // 检查用户是否已存在
    const userResult = await db.collection('users').where({
      _openid: OPENID
    }).get()

    let user
    
    if (userResult.data.length === 0) {
      // 新用户，创建用户记录
      const newUser = {
        _openid: OPENID,
        nickname: userInfo.nickName,
        avatarUrl: userInfo.avatarUrl,
        level: 1,
        stats: {
          totalMatches: 0,
          totalWins: 0,
          winRate: 0,
          currentStreak: 0,
          bestStreak: 0,
          weeklyGoal: 2,
          trends: {
            weeklyTrend: 0,
            monthlyTrend: 0,
            skillImprovement: 0
          }
        },
        equipment: [],
        settings: {
          privacy: 'public',
          notifications: {
            matchReminder: true,
            weeklyReport: true,
            achievements: true
          },
          theme: 'auto'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }

      const createResult = await db.collection('users').add({
        data: newUser
      })

      user = {
        _id: createResult._id,
        ...newUser
      }
    } else {
      // 现有用户，更新信息
      user = userResult.data[0]
      
      // 更新用户信息
      await db.collection('users').doc(user._id).update({
        data: {
          nickname: userInfo.nickName,
          avatarUrl: userInfo.avatarUrl,
          updatedAt: new Date()
        }
      })
      
      user.nickname = userInfo.nickName
      user.avatarUrl = userInfo.avatarUrl
    }

    return {
      success: true,
      user: user
    }
  } catch (error) {
    console.error('登录失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}