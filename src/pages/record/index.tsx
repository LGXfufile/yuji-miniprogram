import React, { useState } from 'react'
import { View, Text, Button, Input, Picker } from '@tarojs/components'
import { showToast, navigateBack } from '@tarojs/taro'
import { useMatchStore } from '@/stores'
import { Match } from '@/types'
import './index.scss'

const Record: React.FC = () => {
  const { saveMatch, loading } = useMatchStore()
  
  const [formData, setFormData] = useState({
    type: 'singles' as 'singles' | 'doubles' | 'mixed',
    venue: '',
    myScore: 0,
    opponentScore: 0,
    duration: 60,
    notes: '',
    tags: [] as string[]
  })

  const matchTypes = [
    { label: '单打', value: 'singles' },
    { label: '双打', value: 'doubles' },
    { label: '混双', value: 'mixed' }
  ]

  const commonVenues = [
    '体育馆A',
    '体育馆B',
    '社区活动中心',
    '学校体育馆',
    '羽毛球俱乐部',
    '其他'
  ]

  const commonTags = [
    '训练赛', '友谊赛', '比赛', '练习',
    '发球练习', '网前技术', '后场高远球', '杀球练习'
  ]

  const handleTypeChange = (e: any) => {
    const index = e.detail.value
    setFormData(prev => ({
      ...prev,
      type: matchTypes[index].value as any
    }))
  }

  const handleVenueChange = (e: any) => {
    const index = e.detail.value
    setFormData(prev => ({
      ...prev,
      venue: commonVenues[index]
    }))
  }

  const handleScoreChange = (type: 'my' | 'opponent', value: string) => {
    const score = parseInt(value) || 0
    setFormData(prev => ({
      ...prev,
      [type === 'my' ? 'myScore' : 'opponentScore']: score
    }))
  }

  const handleTagToggle = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) 
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }))
  }

  const validateForm = () => {
    if (!formData.venue.trim()) {
      showToast({ title: '请选择场地', icon: 'none' })
      return false
    }
    
    if (formData.myScore === 0 && formData.opponentScore === 0) {
      showToast({ title: '请输入比分', icon: 'none' })
      return false
    }
    
    return true
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    const matchData: Omit<Match, '_id' | 'createdAt'> = {
      type: formData.type,
      players: {
        teamA: ['current_user'], // 当前用户
        teamB: ['opponent'] // 对手占位符
      },
      score: {
        teamA: formData.myScore,
        teamB: formData.opponentScore
      },
      winner: formData.myScore > formData.opponentScore ? 'teamA' : 'teamB',
      duration: formData.duration,
      venue: formData.venue,
      date: new Date(),
      notes: formData.notes,
      tags: formData.tags,
      media: {
        photos: [],
        videos: []
      },
      createdBy: 'current_user',
      confirmedBy: ['current_user']
    }

    try {
      await saveMatch(matchData)
      showToast({ title: '记录成功', icon: 'success' })
      setTimeout(() => {
        navigateBack()
      }, 1500)
    } catch (error) {
      showToast({ title: '记录失败，请重试', icon: 'error' })
    }
  }

  const handleQuickRecord = (result: 'win' | 'lose') => {
    setFormData(prev => ({
      ...prev,
      myScore: result === 'win' ? 21 : 19,
      opponentScore: result === 'win' ? 19 : 21
    }))
  }

  return (
    <View className="container">
      {/* 快速记录 */}
      <View className="quick-record card">
        <Text className="section-title">快速记录</Text>
        <View className="quick-buttons">
          <Button 
            className="btn btn-success quick-btn"
            onClick={() => handleQuickRecord('win')}
          >
            🏆 我赢了
          </Button>
          <Button 
            className="btn btn-error quick-btn"
            onClick={() => handleQuickRecord('lose')}
          >
            😔 我输了
          </Button>
        </View>
      </View>

      {/* 比赛类型 */}
      <View className="form-section card">
        <Text className="section-title">比赛类型</Text>
        <Picker 
          mode="selector"
          range={matchTypes.map(t => t.label)}
          onChange={handleTypeChange}
        >
          <View className="picker-item">
            <Text>{matchTypes.find(t => t.value === formData.type)?.label}</Text>
            <Text className="picker-arrow">›</Text>
          </View>
        </Picker>
      </View>

      {/* 场地选择 */}
      <View className="form-section card">
        <Text className="section-title">比赛场地</Text>
        <Picker 
          mode="selector"
          range={commonVenues}
          onChange={handleVenueChange}
        >
          <View className="picker-item">
            <Text>{formData.venue || '请选择场地'}</Text>
            <Text className="picker-arrow">›</Text>
          </View>
        </Picker>
      </View>

      {/* 比分输入 */}
      <View className="form-section card">
        <Text className="section-title">比赛比分</Text>
        <View className="score-input">
          <View className="score-item">
            <Text className="score-label">我的得分</Text>
            <Input
              className="score-field"
              type="number"
              value={formData.myScore.toString()}
              onInput={(e) => handleScoreChange('my', e.detail.value)}
              placeholder="0"
            />
          </View>
          <View className="score-divider">:</View>
          <View className="score-item">
            <Text className="score-label">对手得分</Text>
            <Input
              className="score-field"
              type="number"
              value={formData.opponentScore.toString()}
              onInput={(e) => handleScoreChange('opponent', e.detail.value)}
              placeholder="0"
            />
          </View>
        </View>
        
        {/* 比赛结果预览 */}
        {(formData.myScore > 0 || formData.opponentScore > 0) && (
          <View className="result-preview">
            <Text className={`result-text ${formData.myScore > formData.opponentScore ? 'win' : 'lose'}`}>
              {formData.myScore > formData.opponentScore ? '🏆 胜利' : '😔 失败'}
            </Text>
          </View>
        )}
      </View>

      {/* 比赛时长 */}
      <View className="form-section card">
        <Text className="section-title">比赛时长</Text>
        <View className="duration-selector">
          {[30, 45, 60, 90, 120].map(duration => (
            <Button
              key={duration}
              className={`duration-btn ${formData.duration === duration ? 'active' : ''}`}
              onClick={() => setFormData(prev => ({ ...prev, duration }))}
            >
              {duration}分钟
            </Button>
          ))}
        </View>
      </View>

      {/* 标签选择 */}
      <View className="form-section card">
        <Text className="section-title">比赛标签</Text>
        <View className="tags-container">
          {commonTags.map(tag => (
            <Button
              key={tag}
              className={`tag-btn ${formData.tags.includes(tag) ? 'active' : ''}`}
              onClick={() => handleTagToggle(tag)}
            >
              {tag}
            </Button>
          ))}
        </View>
      </View>

      {/* 备注 */}
      <View className="form-section card">
        <Text className="section-title">比赛备注</Text>
        <Input
          className="notes-input"
          value={formData.notes}
          onInput={(e) => setFormData(prev => ({ ...prev, notes: e.detail.value }))}
          placeholder="记录比赛心得、技术要点等..."
          maxlength={200}
        />
        <Text className="char-count">{formData.notes.length}/200</Text>
      </View>

      {/* 提交按钮 */}
      <View className="submit-section">
        <Button
          className="btn btn-primary submit-btn"
          onClick={handleSubmit}
          loading={loading}
        >
          {loading ? '保存中...' : '保存记录'}
        </Button>
      </View>
    </View>
  )
}

export default Record