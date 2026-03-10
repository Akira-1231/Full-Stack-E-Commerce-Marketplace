import router from './router'
import store from './store'
import { Message } from 'element-ui'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from '@/utils/auth'
import getPageTitle from '@/utils/get-page-title'

NProgress.configure({ showSpinner: false })

const blackList = ['/cart', '/profile', '/wishlist', '/order']
const blackListAdmin = ['/admin/users', '/admin/listings', '/admin/reviews']
router.beforeEach(async (to, from, next) => {
  NProgress.start()
  document.title = getPageTitle(to.meta.title)

  const hasToken = getToken()
  if (localStorage.getItem('token') == 'undefined') {
    if (blackList.includes(to.path))
      next(`/login?redirect=${to.path}`)
    else if (blackListAdmin.includes(to.path))
      next(`/admin/login?redirect=${to.path}`)
    else
      next()
  } else {
    if(localStorage.getItem('isAdmin')==false)
      next(`/admin/login?redirect=${to.path}`)
    next()
  }
  // if (hasToken) {
  //   if (to.path === '/login') {
  //     next({ path: '/' })
  //     NProgress.done()
  //   } else {
  //     const hasGetUserInfo = store.getters.name
  //     if (hasGetUserInfo) {
  //       next()
  //     } else {
  //       try {
  //         await store.dispatch('user/getInfo')
  //         next()
  //       } catch (error) {
  //         console.error('[permission] Failed to fetch user info:', error)
  //         await store.dispatch('user/resetToken')

  //         // ✅ 避免死循环，只在非 login 页跳转
  //         if (to.path !== '/login') {
  //           Message.error('Login expired, please sign in again.')
  //           next(`/login?redirect=${to.path}`)
  //         } else {
  //           next()
  //         }
  //         NProgress.done()
  //       }
  //     }
  //   }
  // } else {
  //   next()
  //   // if (whiteList.includes(to.path)) {
  //   //   next()
  //   // } else {
  //   //   next(`/login?redirect=${to.path}`)
  //   //   NProgress.done()
  //   // }
  // }
})

router.afterEach(() => {
  NProgress.done()
})