import request from '@/utils/request'

export function listGenerationRecord(query) {
  return request({
    url: '/system/generationrecord/list',
    method: 'get',
    params: query
  })
}

export function getGenerationRecord(id) {
  return request({
    url: '/system/generationrecord/' + id,
    method: 'get'
  })
}

export function cancelGenerationRecord(id) {
  return request({
    url: '/system/generationrecord/' + id + '/cancel',
    method: 'put'
  })
}

export function retryGenerationRecord(id) {
  return request({
    url: '/system/generationrecord/' + id + '/retry',
    method: 'put'
  })
}

export function getGenerationRecordStatistics() {
  return request({
    url: '/system/generationrecord/statistics',
    method: 'get'
  })
}
