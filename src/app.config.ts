export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/record/index',
    'pages/statistics/index',
    'pages/profile/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: '羽迹',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#666',
    selectedColor: '#007AFF',
    backgroundColor: '#fafafa',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        iconPath: 'assets/icons/home.png',
        selectedIconPath: 'assets/icons/home-active.png',
        text: '首页'
      },
      {
        pagePath: 'pages/record/index',
        iconPath: 'assets/icons/record.png',
        selectedIconPath: 'assets/icons/record-active.png',
        text: '记录'
      },
      {
        pagePath: 'pages/statistics/index',
        iconPath: 'assets/icons/statistics.png',
        selectedIconPath: 'assets/icons/statistics-active.png',
        text: '数据'
      },
      {
        pagePath: 'pages/profile/index',
        iconPath: 'assets/icons/profile.png',
        selectedIconPath: 'assets/icons/profile-active.png',
        text: '我的'
      }
    ]
  }
})