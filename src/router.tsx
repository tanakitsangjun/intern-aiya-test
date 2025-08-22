import { Router,createRoute, createRootRoute } from '@tanstack/react-router'
import App from './App'
import Home from './pages/Home';
import Loginpage from './pages/Login';
import Error401Page from './pages/Error401';

const rootRoute =  createRootRoute({
  component: App,
})


const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: Loginpage,
  })

const homerouter =  createRoute({
  getParentRoute: () => rootRoute,
  path: '/home',
  component: Home,
})
const Error401 =  createRoute({
  getParentRoute: () => rootRoute,
  path: '/error401',
  component: Error401Page,
})

// รวม Routes ทั้งหมดเข้าด้วยกัน
const routeTree = rootRoute.addChildren([indexRoute,homerouter,Error401])

// สร้าง Router instance
export const router = new Router({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}