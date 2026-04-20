import request from '@/utils/request'

export function listChatSession(query) {
  return request({
    url: '/system/chatsession/list',
    method: 'get',
    params: query
  })
}

export function getChatSession(id) {
  return request({
    url: '/system/chatsession/' + id,
    method: 'get'
  })
}

export function addChatSession(data) {
  return request({
    url: '/system/chatsession',
    method: 'post',
    data: data
  })
}

export function updateChatSession(data) {
  return request({
    url: '/system/chatsession',
    method: 'put',
    data: data
  })
}

export function delChatSession(id) {
  return request({
    url: '/system/chatsession/' + id,
    method: 'delete'
  })
}

export function archiveChatSession(id) {
  return request({
    url: '/system/chatsession/' + id + '/archive',
    method: 'put'
  })
}

export function listChatMessage(query) {
  return request({
    url: '/system/chatsession/' + query.sessionId + '/messages',
    method: 'get',
    params: query
  })
}

export function getChatStatistics() {
  return request({
    url: '/system/chatsession/statistics',
    method: 'get'
  })
}
