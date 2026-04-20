import request from '@/utils/request'

export function listComputePower(query) {
  return request({
    url: '/system/computepower/list',
    method: 'get',
    params: query
  })
}

export function getComputePower(id) {
  return request({
    url: '/system/computepower/' + id,
    method: 'get'
  })
}

export function getComputePowerByUser(userId) {
  return request({
    url: '/system/computepower/user/' + userId,
    method: 'get'
  })
}

export function rechargeComputePower(data) {
  return request({
    url: '/system/computepower/recharge',
    method: 'post',
    data: data
  })
}

export function deductComputePower(data) {
  return request({
    url: '/system/computepower/deduct',
    method: 'post',
    data: data
  })
}

export function listPowerLog(query) {
  return request({
    url: '/system/computepower/log/list',
    method: 'get',
    params: query
  })
}

export function getComputePowerStatistics() {
  return request({
    url: '/system/computepower/statistics',
    method: 'get'
  })
}
