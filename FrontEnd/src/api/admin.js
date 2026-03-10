import request from '@/utils/request'

// const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2ODI4NzRhYzA5NDg5ZmQ0MWI4NjEwYTMiLCJpYXQiOjE3NDc0ODk3NzQsImV4cCI6MTc0NzQ5Njk3NH0.bo6kaQy0Asr3Ssab1NJXrdVrA_q64_Q5HvSYRjH1ci0'

// export function getAllListings() {
//   return request({
//     url: '/admin/listings',
//     method: 'get',
//     headers: {
//       Authorization: `Bearer ${token}`
//     }
//   })
// }

/**
 * Admin Authentication
 */
export function loginAdmin(data) {
  return request({
    url: '/admin/login',
    method: 'post',
    data,
  })
}

/**
 * User Management
 */
export function getAllUsers(params) {
  return request({
    url: '/admin/users',
    method: 'get',
    params
  })
}

export function getUser(id) {
  return request({
    url: `/admin/users/${id}`,
    method: 'get'
  })
}

export function updateUser(id, data) {
  return request({
    url: `/admin/users/${id}`,
    method: 'put',
    data
  })
}

export function disableUser(id, active) {
  return request({
    url: `/admin/users/${id}/disable`,
    method: 'patch',
    data: { active },
  })
}

export function deleteUser(id) {
  return request({
    url: `/admin/users/${id}`,
    method: 'delete',
  })
}

export function getUserListings(id) {
  return request({
    url: `/admin/users/${id}/listings`,
    method: 'get'
  })
}

export function getUserReviews(id) {
  return request({
    url: `/admin/users/${id}/reviews`,
    method: 'get'
  })
}

/**
 * Listing Management
 */
export function getAllListings() {
  return request({
    url: '/admin/listings',
    method: 'get'
  })
}

export function getListing(id) {
  return request({
    url: `/admin/listings/${id}`,
    method: 'get'
  })
}

export function updateListing(id, data) {
  return request({
    url: `/admin/listings/${id}`,
    method: 'patch',
    data
  })
}

export function disableListing(id, disabled) {
  return request({
    url: `/admin/listings/${id}/disable`,
    method: 'patch',
    data: { disabled }
  })
}

export function deleteListing(id) {
  return request({
    url: `/admin/listings/${id}`,
    method: 'delete'
  })
}

export function getListingReviews(id) {
  return request({
    url: `/admin/listings/${id}/reviews`,
    method: 'get'
  })
}

/**
 * Review & Comment Moderation
 */
export function getAllReviews(params) {
  return request({
    url: '/admin/reviews',
    method: 'get',
    params
  })
}

export function searchReviews(keyword) {
  return request({
    url: '/admin/reviews/search',
    method: 'post',
    data: { keyword }
  })
}

export function toggleReview(id) {
  return request({
    url: `/admin/reviews/${id}/visibility`,
    method: 'put'
  })
}

/**
 * Orders and Activity Logs
 */

export function getSalesLogs(params) {
  return request({
    url: '/admin/orders/logs',
    method: 'get',
    params
  })
}

export function exportSalesAsJSON(format = 'csv') {
  return request({
    url: '/admin/orders/export/json',
    method: 'get'
  })
}

export function exportSalesAsCSV(format = 'csv') {
  return request({
    url: '/admin/orders/export/csv',
    method: 'get'
  })
}
