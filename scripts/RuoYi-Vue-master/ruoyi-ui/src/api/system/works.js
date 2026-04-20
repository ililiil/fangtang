import request from '@/utils/request'

export function listWorks(query) {
  return request({
    url: '/system/works/list',
    method: 'get',
    params: query
  })
}

export function getWorks(id) {
  return request({
    url: '/system/works/' + id,
    method: 'get'
  })
}

export function addWorks(data) {
  return request({
    url: '/system/works',
    method: 'post',
    data: data
  })
}

export function updateWorks(data) {
  return request({
    url: '/system/works',
    method: 'put',
    data: data
  })
}

export function delWorks(id) {
  return request({
    url: '/system/works/' + id,
    method: 'delete'
  })
}

export function auditWorks(id, data) {
  return request({
    url: '/system/works/' + id + '/audit',
    method: 'put',
    data: data
  })
}

export function topWorks(id, data) {
  return request({
    url: '/system/works/' + id + '/top',
    method: 'put',
    data: data
  })
}

export function exportWorks(query) {
  return request({
    url: '/system/works/export',
    method: 'get',
    params: query,
    responseType: 'blob'
  })
}

export function listWorksCategory() {
  return request({
    url: '/system/works/category/list',
    method: 'get'
  })
}
