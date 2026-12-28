/**
 * OSS 签名直传 · 未央 2026-12-29
 *
 * 用法：把 dataURL / Blob 直接 PUT 到 OSS，返回公网 URL；不再把 base64 塞进 JSON 请求体。
 * 依赖：POST /api/upload/oss-sign 拿签名（需登录），浏览器直接 PUT 到 OSS（桶已配 CORS）。
 */
import api from '../api'

const cache = new Map()   // dataUrl/签名 → Promise<url>，同一张图不重复上传

export function dataUrlToBlob(dataUrl) {
  const parts = String(dataUrl || '').split(',')
  if (parts.length < 2) throw new Error('图片数据无效')
  const mime = (parts[0].match(/data:([^;]+)/) || [])[1] || 'image/jpeg'
  const bin = atob(parts[1])
  const arr = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
  return new Blob([arr], { type: mime })
}

export async function uploadBlobToOss(blob) {
  const contentType = blob.type || 'image/jpeg'
  const res = await api.post('/upload/oss-sign', { contentType, size: blob.size })
  const d = res && res.data
  if (!d || !d.uploadUrl || !d.url) throw new Error('获取上传地址失败')
  const put = await fetch(d.uploadUrl, {
    method: 'PUT',
    headers: d.headers || { 'Content-Type': contentType },
    body: blob,
  })
  if (!put.ok) throw new Error('图片上传失败（' + put.status + '）')
  return d.url
}

export function toOssUrl(dataUrl) {
  const key = String(dataUrl || '')
  if (!key) return Promise.reject(new Error('图片数据为空'))
  if (!key.startsWith('data:')) return Promise.resolve(key)   // 已是 URL
  if (cache.has(key)) return cache.get(key)
  const p = uploadBlobToOss(dataUrlToBlob(key)).catch((e) => {
    cache.delete(key)
    throw e
  })
  cache.set(key, p)
  return p
}
