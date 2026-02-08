import { create } from 'zustand'
import { User, Match, UserStats } from '@/types'

interface UserState {
  user: User | null
  isLoggedIn: boolean
  loading: boolean
  error: string | null
  
  // Actions
  setUser: (user: User) => void
  updateUserStats: (stats: Partial<UserStats>) => void
  login: () => Promise<void>
  logout: () => void
  clearError: () => void
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoggedIn: false,
  loading: false,
  error: null,

  setUser: (user: User) => {
    set({ user, isLoggedIn: true, error: null })
  },

  updateUserStats: (stats: Partial<UserStats>) => {
    const { user } = get()
    if (user) {
      set({
        user: {
          ...user,
          stats: { ...user.stats, ...stats }
        }
      })
    }
  },

  login: async () => {
    set({ loading: true, error: null })
    try {
      // 微信登录
      const loginRes = await wx.login()
      if (!loginRes.code) {
        throw new Error('微信登录失败')
      }

      // 获取用户信息
      const userProfile = await wx.getUserProfile({
        desc: '用于完善用户资料'
      })

      // 调用云函数登录
      const result = await wx.cloud.callFunction({
        name: 'login',
        data: {
          code: loginRes.code,
          userInfo: userProfile.userInfo
        }
      })

      if (result.result?.success) {
        set({
          user: result.result.user,
          isLoggedIn: true,
          loading: false,
          error: null
        })
      } else {
        throw new Error(result.result?.error || '登录失败')
      }
    } catch (error: any) {
      set({
        loading: false,
        error: error.message || '登录失败'
      })
    }
  },

  logout: () => {
    set({
      user: null,
      isLoggedIn: false,
      error: null
    })
  },

  clearError: () => {
    set({ error: null })
  }
}))

interface MatchState {
  matches: Match[]
  currentMatch: Match | null
  loading: boolean
  error: string | null
  
  // Actions
  setMatches: (matches: Match[]) => void
  addMatch: (match: Match) => void
  updateMatch: (matchId: string, updates: Partial<Match>) => void
  deleteMatch: (matchId: string) => void
  setCurrentMatch: (match: Match | null) => void
  loadMatches: () => Promise<void>
  saveMatch: (match: Omit<Match, '_id' | 'createdAt'>) => Promise<void>
  clearError: () => void
}

export const useMatchStore = create<MatchState>((set, get) => ({
  matches: [],
  currentMatch: null,
  loading: false,
  error: null,

  setMatches: (matches: Match[]) => {
    set({ matches, error: null })
  },

  addMatch: (match: Match) => {
    const { matches } = get()
    set({ matches: [match, ...matches] })
  },

  updateMatch: (matchId: string, updates: Partial<Match>) => {
    const { matches } = get()
    const updatedMatches = matches.map(match =>
      match._id === matchId ? { ...match, ...updates } : match
    )
    set({ matches: updatedMatches })
  },

  deleteMatch: (matchId: string) => {
    const { matches } = get()
    const filteredMatches = matches.filter(match => match._id !== matchId)
    set({ matches: filteredMatches })
  },

  setCurrentMatch: (match: Match | null) => {
    set({ currentMatch: match })
  },

  loadMatches: async () => {
    set({ loading: true, error: null })
    try {
      const result = await wx.cloud.callFunction({
        name: 'getMatches',
        data: {}
      })

      if (result.result?.success) {
        set({
          matches: result.result.matches,
          loading: false,
          error: null
        })
      } else {
        throw new Error(result.result?.error || '加载比赛记录失败')
      }
    } catch (error: any) {
      set({
        loading: false,
        error: error.message || '加载比赛记录失败'
      })
    }
  },

  saveMatch: async (matchData: Omit<Match, '_id' | 'createdAt'>) => {
    set({ loading: true, error: null })
    try {
      const result = await wx.cloud.callFunction({
        name: 'saveMatch',
        data: { match: matchData }
      })

      if (result.result?.success) {
        const newMatch = result.result.match
        get().addMatch(newMatch)
        set({ loading: false, error: null })
      } else {
        throw new Error(result.result?.error || '保存比赛记录失败')
      }
    } catch (error: any) {
      set({
        loading: false,
        error: error.message || '保存比赛记录失败'
      })
    }
  },

  clearError: () => {
    set({ error: null })
  }
}))

interface StatisticsState {
  weeklyStats: any
  monthlyStats: any
  yearlyStats: any
  heatmapData: any[]
  loading: boolean
  error: string | null
  
  // Actions
  loadStatistics: (period: 'week' | 'month' | 'year') => Promise<void>
  loadHeatmapData: (year: number) => Promise<void>
  clearError: () => void
}

export const useStatisticsStore = create<StatisticsState>((set, get) => ({
  weeklyStats: null,
  monthlyStats: null,
  yearlyStats: null,
  heatmapData: [],
  loading: false,
  error: null,

  loadStatistics: async (period: 'week' | 'month' | 'year') => {
    set({ loading: true, error: null })
    try {
      const result = await wx.cloud.callFunction({
        name: 'getStatistics',
        data: { period }
      })

      if (result.result?.success) {
        const stats = result.result.statistics
        set({
          [`${period}lyStats`]: stats,
          loading: false,
          error: null
        })
      } else {
        throw new Error(result.result?.error || '加载统计数据失败')
      }
    } catch (error: any) {
      set({
        loading: false,
        error: error.message || '加载统计数据失败'
      })
    }
  },

  loadHeatmapData: async (year: number) => {
    set({ loading: true, error: null })
    try {
      const result = await wx.cloud.callFunction({
        name: 'getHeatmapData',
        data: { year }
      })

      if (result.result?.success) {
        set({
          heatmapData: result.result.data,
          loading: false,
          error: null
        })
      } else {
        throw new Error(result.result?.error || '加载热力图数据失败')
      }
    } catch (error: any) {
      set({
        loading: false,
        error: error.message || '加载热力图数据失败'
      })
    }
  },

  clearError: () => {
    set({ error: null })
  }
}))