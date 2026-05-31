export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/history/index',
    'pages/goal/index',
    'pages/settings/index',
  ],
  window: {
    navigationBarBackgroundColor: '#FFF5F7',
    navigationBarTitleText: 'MochiWeight',
    navigationBarTextStyle: 'black',
    backgroundColor: '#FFF5F7',
  },
  tabBar: {
    custom: true,
    color: '#C4B4BA',
    selectedColor: '#D97B96',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      { pagePath: 'pages/home/index',     text: '首页' },
      { pagePath: 'pages/history/index',  text: '历史' },
      { pagePath: 'pages/goal/index',     text: '目标' },
      { pagePath: 'pages/settings/index', text: '设置' },
    ],
  },
});
