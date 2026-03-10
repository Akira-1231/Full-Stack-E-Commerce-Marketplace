import request from '@/utils/request'

export function search(data) {
  return request({
    url: '/search',
    method: 'post',
    data
  })
}

export function createListing(data) {
  return request({
    url: '/users/listings',
    method: 'post',
    data
  })
}