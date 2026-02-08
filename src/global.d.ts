/// <reference types="@tarojs/taro" />

declare module '*.png'
declare module '*.gif'
declare module '*.jpg'
declare module '*.jpeg'
declare module '*.svg'
declare module '*.css'
declare module '*.less'
declare module '*.scss'
declare module '*.sass'
declare module '*.styl'

// 微信小程序全局对象
declare const wx: any

// Taro 全局配置
declare function defineAppConfig(config: any): any
declare function definePageConfig(config: any): any