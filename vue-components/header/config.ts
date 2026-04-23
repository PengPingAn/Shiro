import type { Component } from 'vue'

import {
  FaSolidCircle,
  FaSolidCircleNotch,
  FaSolidComments,
  FaSolidDotCircle,
  FaSolidFeatherAlt,
  FaSolidHistory,
  FaSolidUserFriends,
  IcTwotoneSignpost,
  IonBook,
  MdiFlask,
  MdiLightbulbOn20,
  MingcuteAlignBottomFill,
  RMixPlanet,
} from './icons'

export interface IHeaderMenu {
  title: string
  path: string
  type?: string
  icon: Component
  subMenu?: IHeaderMenu[]
  exclude?: string[]
}

export const headerMenuConfig: IHeaderMenu[] = [
  {
    title: '首页',
    path: '/',
    type: 'Home',
    icon: FaSolidDotCircle,
    subMenu: [],
  },
  {
    title: '文稿',
    path: '/posts',
    type: 'Post',
    subMenu: [],
    icon: IcTwotoneSignpost,
  },
  {
    title: '手记',
    type: 'Note',
    path: '/notes',
    icon: FaSolidFeatherAlt,
    exclude: ['/notes/topics'],
  },
  {
    title: '时光',
    icon: FaSolidHistory,
    path: '/timeline',
    subMenu: [
      {
        title: '手记',
        icon: FaSolidFeatherAlt,
        path: '/timeline?type=note',
      },
      {
        title: '文稿',
        icon: IonBook,
        path: '/timeline?type=post',
      },
      {
        title: '回忆',
        icon: FaSolidCircle,
        path: '/timeline?memory=1',
      },
      {
        title: '专栏',
        path: '/notes/topics',
        icon: MingcuteAlignBottomFill,
      },
    ],
  },
  {
    title: '友链',
    icon: FaSolidUserFriends,
    path: '/friends',
  },
  {
    title: '更多',
    icon: FaSolidCircleNotch,
    path: '#',
    subMenu: [
      {
        title: '思考',
        icon: MdiLightbulbOn20,
        path: '/thinking',
      },
      {
        title: '项目',
        icon: MdiFlask,
        path: '/projects',
      },
      {
        title: '一言',
        path: '/says',
        icon: FaSolidComments,
      },
      {
        title: '跃迁',
        icon: RMixPlanet,
        path: 'https://travel.moe/go.html',
      },
    ],
  },
]

// 站点信息配置
export const siteConfig = {
  avatar: 'https://avatars.githubusercontent.com/u/41265413',
  title: 'Shiro',
  seoTitle: "Innei's Blog",
}
