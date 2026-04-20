import request from '@/utils/request'

export function listInviteCode(query) {
  return request({
    url: '/system/invitecode/list',
    method: 'get',
    params: query
  })
}

export function getInviteCode(id) {
  return request({
    url: '/system/invitecode/' + id,
    method: 'get'
  })
}

export function addInviteCode(data) {
  return request({
    url: '/system/invitecode',
    method: 'post',
    data: data
  })
}

export function updateInviteCode(data) {
  return request({
    url: '/system/invitecode',
    method: 'put',
    data: data
  })
}

export function delInviteCode(id) {
  return request({
    url: '/system/invitecode/' + id,
    method: 'delete'
  })
}

export function validateInviteCode(code) {
  return request({
    url: '/system/invitecode/validate',
    method: 'post',
    data: { code }
  })
}

export function batchGenerateInviteCode(data) {
  return request({
    url: '/system/invitecode/batchGenerate',
    method: 'post',
    data: data
  })
}

export function exportInviteCode(query) {
  return request({
    url: '/system/invitecode/export',
    method: 'get',
    params: query,
    responseType: 'blob'
  })
}
