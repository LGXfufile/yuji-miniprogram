# 羽迹 - 羽毛球爱好者记录与社交小程序

<div align="center">
  <img src="./assets/logo.png" alt="羽迹 Logo" width="120" height="120">
  
  <h3>记录每一次挥拍，见证每一次进步</h3>
  
  [![GitHub Actions](https://github.com/LGXfufile/yuji-miniprogram/workflows/Deploy%20Yuji%20MiniProgram/badge.svg)](https://github.com/LGXfufile/yuji-miniprogram/actions)
  [![Vercel](https://img.shields.io/badge/Vercel-deployed-success)](https://yuji-h5.vercel.app)
  [![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
</div>

## ✨ 功能特性

### 🏸 核心功能
- **比赛记录** - 快速记录单打/双打/混双比赛结果
- **数据统计** - 多维度统计分析，包含胜率、连胜、时间分布等
- **热力图展示** - GitHub风格的年度活跃热力图
- **成就系统** - 多种成就徽章，激励持续运动

### 🎨 设计特色
- **苹果风格UI** - 参考Apple官网设计语言，简洁优雅
- **深色模式支持** - 自适应系统主题，护眼体验
- **响应式设计** - 完美适配各种屏幕尺寸
- **流畅动效** - 精心设计的交互动画

### 🔧 技术亮点
- **Taro框架** - 一套代码多端运行，支持小程序和H5
- **TypeScript** - 完整的类型定义，提升开发效率
- **Zustand状态管理** - 轻量级状态管理方案
- **微信云开发** - 一体化后端服务，无需服务器
- **CI/CD自动化** - GitHub Actions + Vercel 自动部署

## 🚀 快速开始

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0
- 微信开发者工具

### 安装依赖
```bash
# 克隆项目
git clone https://github.com/LGXfufile/yuji-miniprogram.git
cd yuji-miniprogram

# 安装依赖
npm install
```

### 开发调试
```bash
# 启动小程序开发
npm run dev:weapp

# 启动H5开发
npm run dev:h5

# 类型检查
npm run type-check

# 代码检查
npm run lint
```

### 构建部署
```bash
# 构建小程序
npm run build:weapp

# 构建H5版本
npm run build:h5
```

## 📱 项目结构

```
yuji-miniprogram/
├── .github/workflows/          # CI/CD配置
├── cloudfunctions/            # 云函数
│   ├── login/                # 用户登录
│   ├── saveMatch/            # 保存比赛记录
│   ├── getMatches/           # 获取比赛记录
│   └── getStatistics/        # 获取统计数据
├── src/                      # 源代码
│   ├── components/           # 公共组件
│   │   └── CalendarHeatmap/  # 热力图组件
│   ├── pages/               # 页面
│   │   ├── index/           # 首页
│   │   ├── record/          # 记录页
│   │   ├── statistics/      # 统计页
│   │   └── profile/         # 个人页
│   ├── stores/              # 状态管理
│   ├── types/               # 类型定义
│   ├── app.tsx              # 应用入口
│   ├── app.config.ts        # 应用配置
│   └── app.scss             # 全局样式
├── config/                   # 构建配置
├── package.json
├── tsconfig.json
├── project.config.json       # 小程序配置
└── vercel.json              # Vercel配置
```

## 🎯 核心页面

### 首页 (index)
- 用户信息展示
- 今日战绩统计
- 快捷操作入口
- 最近比赛记录

### 记录页 (record)
- 快速记录胜负
- 详细比赛信息录入
- 比赛类型选择
- 场地和标签管理

### 统计页 (statistics)
- 周/月/年数据切换
- 热力图可视化
- 时间分布分析
- 成就徽章展示

### 个人页 (profile)
- 个人资料管理
- 数据概览
- 功能设置
- 关于信息

## 🛠 技术栈

### 前端技术
- **框架**: Taro 4.x + React 18
- **语言**: TypeScript 5.x
- **样式**: Sass + CSS Variables
- **状态管理**: Zustand
- **UI组件**: 自研组件库（苹果风格）

### 后端服务
- **云开发**: 微信云开发
- **数据库**: 云数据库（MongoDB-like）
- **云函数**: Node.js 16+
- **云存储**: 文件存储服务

### 开发工具
- **构建工具**: Webpack 5
- **代码检查**: ESLint + TypeScript
- **版本控制**: Git
- **CI/CD**: GitHub Actions
- **部署平台**: 微信小程序 + Vercel

## 📊 数据模型

### 用户模型 (User)
```typescript
interface User {
  _id: string
  _openid: string
  nickname: string
  avatarUrl: string
  level: number
  stats: UserStats
  equipment: UserEquipment[]
  settings: UserSettings
  createdAt: Date
  updatedAt: Date
}
```

### 比赛模型 (Match)
```typescript
interface Match {
  _id: string
  type: 'singles' | 'doubles' | 'mixed'
  players: { teamA: string[], teamB: string[] }
  score: { teamA: number, teamB: number }
  winner: 'teamA' | 'teamB'
  duration: number
  venue: string
  date: Date
  notes: string
  tags: string[]
  media: { photos: string[], videos: string[] }
  createdBy: string
  confirmedBy: string[]
  createdAt: Date
}
```

## 🚀 部署指南

### 环境变量配置
在GitHub仓库的Settings → Secrets中添加以下环境变量：

```bash
# 微信小程序相关
WX_APP_ID=你的小程序AppID
WX_PRIVATE_KEY=微信小程序上传密钥
WX_CLOUD_ENV=云环境ID

# Vercel部署相关
VERCEL_TOKEN=Vercel访问令牌
VERCEL_ORG_ID=Vercel组织ID
VERCEL_PROJECT_ID=Vercel项目ID

# 飞书通知相关
FEISHU_WEBHOOK=飞书机器人Webhook地址
```

### 自动部署流程
1. 推送代码到main分支
2. GitHub Actions自动触发
3. 执行类型检查和代码检查
4. 构建小程序和H5版本
5. 部署到微信小程序平台
6. 部署H5版本到Vercel
7. 发送部署通知到飞书

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

### 开发规范
- 使用TypeScript编写代码
- 遵循ESLint规则
- 提交前进行类型检查
- 编写清晰的提交信息

### 提交流程
1. Fork本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源协议。

## 🙏 致谢

- [Taro](https://taro.js.org/) - 多端统一开发框架
- [React](https://reactjs.org/) - 用户界面库
- [Zustand](https://github.com/pmndrs/zustand) - 状态管理库
- [微信云开发](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html) - 后端服务
- [Vercel](https://vercel.com/) - 部署平台

## 📞 联系我们

- 项目地址: [https://github.com/LGXfufile/yuji-miniprogram](https://github.com/LGXfufile/yuji-miniprogram)
- 在线体验: [https://yuji-h5.vercel.app](https://yuji-h5.vercel.app)
- 问题反馈: [Issues](https://github.com/LGXfufile/yuji-miniprogram/issues)

---

<div align="center">
  <p>用心记录每一次挥拍 🏸</p>
  <p>Made with ❤️ by 羽迹团队</p>
</div>