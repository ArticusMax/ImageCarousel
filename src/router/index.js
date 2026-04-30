import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: () => import('@/layouts/default.vue'),
      children: [
        {
          path: '',
          name: 'home',
          meta: {
            title: 'Image Carousel',
          },
          component: () => import('@/pages/index.vue'),
        },
      ],
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title =
    typeof to.meta.title === 'string' && to.meta.title.length > 0 ? to.meta.title : 'Image Carousel'
})
