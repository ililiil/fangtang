import request from '@/utils/request'

export function listProject(query) {
  return request({
    url: '/system/project/list',
    method: 'get',
    params: query
  })
}

export function getProject(id) {
  return request({
    url: '/system/project/' + id,
    method: 'get'
  })
}

export function addProject(data) {
  return request({
    url: '/system/project',
    method: 'post',
    data: data
  })
}

export function updateProject(data) {
  return request({
    url: '/system/project',
    method: 'put',
    data: data
  })
}

export function delProject(id) {
  return request({
    url: '/system/project/' + id,
    method: 'delete'
  })
}

export function exportProject(query) {
  return request({
    url: '/system/project/export',
    method: 'get',
    params: query,
    responseType: 'blob'
  })
}

export function getProjectStatistics() {
  return request({
    url: '/system/project/statistics',
    method: 'get'
  })
}
