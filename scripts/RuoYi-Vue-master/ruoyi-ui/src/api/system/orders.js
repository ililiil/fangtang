import request from '@/utils/request'

export function listOrders(query) {
  return request({
    url: '/system/orders/list',
    method: 'get',
    params: query
  })
}

export function getOrders(id) {
  return request({
    url: '/system/orders/' + id,
    method: 'get'
  })
}

export function updateOrdersStatus(id, data) {
  return request({
    url: '/system/orders/' + id + '/status',
    method: 'put',
    data: data
  })
}

export function refundOrders(id, data) {
  return request({
    url: '/system/orders/' + id + '/refund',
    method: 'put',
    data: data
  })
}

export function exportOrders(query) {
  return request({
    url: '/system/orders/export',
    method: 'get',
    params: query,
    responseType: 'blob'
  })
}

export function getOrdersStatistics() {
  return request({
    url: '/system/orders/statistics',
    method: 'get'
  })
}

export function listOrdersProductType() {
  return request({
    url: '/system/orders/productType/list',
    method: 'get'
  })
}
