import request from '@/utils/request'

export function listAdvertisement(query) {
  return request({
    url: '/system/advertisement/list',
    method: 'get',
    params: query
  })
}

export function getAdvertisement(id) {
  return request({
    url: '/system/advertisement/' + id,
    method: 'get'
  })
}

export function addAdvertisement(data) {
  return request({
    url: '/system/advertisement',
    method: 'post',
    data: data
  })
}

export function updateAdvertisement(data) {
  return request({
    url: '/system/advertisement',
    method: 'put',
    data: data
  })
}

export function delAdvertisement(id) {
  return request({
    url: '/system/advertisement/' + id,
    method: 'delete'
  })
}

export function updateAdvertisementStatus(id, data) {
  return request({
    url: '/system/advertisement/' + id + '/status',
    method: 'put',
    data: data
  })
}

export function sortAdvertisement(data) {
  return request({
    url: '/system/advertisement/sort',
    method: 'put',
    data: data
  })
}

export function listAdvertisementPosition() {
  return request({
    url: '/system/advertisement/positions',
    method: 'get'
  })
}
