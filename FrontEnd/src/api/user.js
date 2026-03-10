import request from '@/utils/request'

export function login(data) {
  return request({
    url: '/users/login',
    method: 'post',
    data
  })
}

export function register(data) {
  return request({
    url: '/users/register',
    method: 'post',
    data
  })
}

export function getInfo() {
  return request({
    url: '/users/profile',
    method: 'get'
  })
}

export function getUserProfile() {
  return request({
    url: '/users/profile',
    method: 'get'
  })
}

export function updateUserProfile(data) {
  return request({
    url: '/users/profile',
    method: 'put',
    data
  })
}

export function changeUserPassword(data) {
  return request({
    url: '/users/profile/password',
    method: 'put',
    data
  })
}

export function logout() {
  return Promise.resolve() // 你没有后端 logout 接口，可以简单 resolve
}

export function get_list() {
  return request({
    url: '/admin/listings',
    method: 'get'
  })
}

export function submitReview(data) {
  return request({
    url: `/users/review`,
    method: 'post',
    data: data
  })
}

export async function toggleReview(reviewId){
  return request({
    url:`/users/reviews/${reviewId}/toggle`,
    method:'patch'
  })
}

