import { lazy } from 'react'
import { Home, Calculator as Calc, History as Hist, Wrench, Settings as Cog } from 'lucide-react'
import HomeSkeleton from './skeletons/HomeSkeleton.jsx'
import CalculatorSkeleton from './skeletons/CalculatorSkeleton.jsx'
import HistorySkeleton from './skeletons/HistorySkeleton.jsx'
import ProgressSkeleton from './skeletons/ProgressSkeleton.jsx'
import GoalsSkeleton from './skeletons/GoalsSkeleton.jsx'
import ToolsSkeleton from './skeletons/ToolsSkeleton.jsx'
import SettingsSkeleton from './skeletons/SettingsSkeleton.jsx'
import AboutSkeleton from './skeletons/AboutSkeleton.jsx'
import NotFoundSkeleton from './skeletons/NotFoundSkeleton.jsx'

export const routes = [
  { path: '/', label: 'Home', icon: Home, nav: true, Page: lazy(() => import('./pages/Home.jsx')), Skeleton: HomeSkeleton },
  { path: '/calculate', label: 'Calculate', icon: Calc, nav: true, Page: lazy(() => import('./pages/Calculator.jsx')), Skeleton: CalculatorSkeleton },
  { path: '/history', label: 'History', icon: Hist, nav: true, Page: lazy(() => import('./pages/History.jsx')), Skeleton: HistorySkeleton },
  { path: '/tools', label: 'Tools', icon: Wrench, nav: true, Page: lazy(() => import('./pages/Tools.jsx')), Skeleton: ToolsSkeleton },
  { path: '/settings', label: 'Settings', icon: Cog, nav: true, Page: lazy(() => import('./pages/Settings.jsx')), Skeleton: SettingsSkeleton },
  { path: '/progress', label: 'Progress', Page: lazy(() => import('./pages/Progress.jsx')), Skeleton: ProgressSkeleton },
  { path: '/goals', label: 'Goals', Page: lazy(() => import('./pages/Goals.jsx')), Skeleton: GoalsSkeleton },
  { path: '/about', label: 'About', Page: lazy(() => import('./pages/About.jsx')), Skeleton: AboutSkeleton }
]

export const navRoutes = routes.filter((r) => r.nav)
export const notFound = { Page: lazy(() => import('./pages/NotFound.jsx')), Skeleton: NotFoundSkeleton }
