import request from '@/utils/request'

// const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2ODI4NWQ5MGY4ZDgwYWM2MTk4NDU0NGIiLCJpYXQiOjE3NDc0ODM1OTAsImV4cCI6MTc0NzQ5MDc5MH0.avWyxRHqzr7_zrecUKfN82MZLTO1rNrrIYEL8Rauv9Q'

export function getCart() {
  return request({
    url: '/cart',
    method: 'get'
  //   headers: {
  //   Authorization: `Bearer ${token}`
  // }
  })
}

export function updateCart(data) {
  return request({
    url: '/cart',
    method: 'post',
    data
  //   headers: {
  //   Authorization: `Bearer ${token}`
  // }
  })
}