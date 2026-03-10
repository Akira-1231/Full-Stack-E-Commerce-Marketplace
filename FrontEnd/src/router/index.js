import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

/* Layout */
import Layout from '@/layout'


export const constantRoutes = [
  {
    path: '/login',
    component: () => import('@/views/login/index'),
    hidden: true
  },

  {
    path: '/404',
    component: () => import('@/views/404'),
    hidden: true
  },

  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [{
      path: 'dashboard',
      name: 'Dashboard',
      component: () => import('@/views/dashboard/index'),
      meta: { title: 'Dashboard', icon: 'dashboard' }
    }]
  },
  {
  path: '/item',
  component: Layout,
  children: [{
    path: ':id',
    name: 'ItemDetail',
    component: () => import('@/views/item/index'),
    meta: { title: 'Product Detail', icon: 'dashboard' }
  }]
},

{
  path: '/profile',
  component: Layout,
  children: [
    { path: '', name: 'Profile', component: () => import('@/views/profile/index') }
  ]
},
  {
  path: '/search',
  component: Layout,
  children: [{
    path: '',
    name: 'Search',
    component: () => import('@/views/product/index'),
    meta: { title: 'Search Products', icon: 'dashboard' }
  }]
},
  {
  path: '/cart',
  component: Layout,
  children: [{
    path: '',
    name: 'Cart',
    component: () => import('@/views/cart/index'),
    meta: { title: 'Cart', icon: 'dashboard' }
  }]
},
  {
  path: '/wishlist',
  component: Layout,
  children: [{
    path: '',
    name: 'Wishlist',
    component: () => import('@/views/wishlist/index'),
    meta: { title: 'Wishlist', icon: 'dashboard' }
  }]
},
  {
  path: '/order',
  component: Layout,
  children: [{
    path: '',
    name: 'Order',
    component: () => import('@/views/order/index'),
    meta: { title: 'Order', icon: 'dashboard' }
  }]
},

  {
    path: '/admin/login',
    component: () => import('@/views/admin/login'),
    hidden: true
  },
  {
  path: '/admin',
  component: () => import('@/layout/admin_index'),
  children: [
    { path: '',              redirect: 'login' },
    // { path: 'login',         name: 'Login',    component: () => import('@/views/admin/login') },
    { path: 'users',         name: 'AdminUsers',    component: () => import('@/views/admin/users') },
    { path: 'listings',      name: 'AdminListings', component: () => import('@/views/admin/listings') },
    { path: 'reviews',       name: 'AdminReviews',  component: () => import('@/views/admin/reviews') },
    { path: 'sales',         name: 'AdminSales',    component: () => import('@/views/admin/sales') },
    { path: 'profile',          name: 'AdminProfile',     component: () => import('@/views/admin/profile') }
  ]
},


  {
    path: 'external-link',
    component: Layout,
    children: [
      {
        path: 'https://google.com',
        meta: { title: 'External Link', icon: 'link' }
      }
    ]
  },

  // 404 page must be placed at the end !!!
  { path: '*', redirect: '/404', hidden: true }
]

const createRouter = () => new Router({
  // mode: 'history', // require service support
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

const router = createRouter()

// Detail see: https://github.com/vuejs/vue-router/issues/1234#issuecomment-357941465
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher // reset router
}

export default router
