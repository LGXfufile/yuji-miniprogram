const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 获取比赛记录云函数
exports.main = async (event, context) => {
  const { limit = 20, skip = 0 } = event
  const { OPENID } = cloud.getWXContext()

  try {
    // 获取用户的比赛记录
    const result = await db.collection('matches')
      .where({
        _openid: OPENID
      })
      .orderBy('date', 'desc')
      .limit(limit)
      .skip(skip)
      .get()

    return {
      success: true,
      matches: result.data
    }
  } catch (error) {
    console.error('获取比赛记录失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}