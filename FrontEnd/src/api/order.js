import request from '@/utils/request'

// const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2ODI4NWQ5MGY4ZDgwYWM2MTk4NDU0NGIiLCJpYXQiOjE3NDc0ODM1OTAsImV4cCI6MTc0NzQ5MDc5MH0.avWyxRHqzr7_zrecUKfN82MZLTO1rNrrIYEL8Rauv9Q'

export function getAllOrders(userId) {
  return request({
    url: `/order/${userId}`,  // use template literal directly, no extra quotes
    method: 'get'
    // headers: { Authorization: `Bearer ${token}` }
  })
}

export function createOrder(data) {
  return request({
    url: '/order',
    method: 'post',
    data
  //   headers: {
  //   Authorization: `Bearer ${token}`
  // }
  })
}