/**
 * 规范化 URL 用于去重比对（忽略末尾斜杠与协议大小写差异）
 */
export function normalizeUrl(raw) {
  try {
    const u = new URL((raw || '').trim())
    const host = u.hostname.toLowerCase()
    const path = u.pathname.replace(/\/+$/, '') || ''
    return `${host}${path}${u.search}`
  } catch (e) {
    return (raw || '').trim().toLowerCase()
  }
}

/**
 * 全站扫描重复书签，返回重复项列表（每组保留第一条，其余标记为可清理重复项）
 */
export function findDuplicateBookmarks(sections, deletedSet = new Set()) {
  const firstSeen = new Map()
  const duplicates = []

  for (const sec of sections) {
    const secPath = sec.path && sec.path.length ? sec.path.join(' / ') : sec.title
    for (const item of sec.items) {
      if (deletedSet.has(item.url)) continue
      const key = normalizeUrl(item.url)
      if (!firstSeen.has(key)) {
        firstSeen.set(key, {
          name: item.name,
          url: item.url,
          sectionId: sec.id,
          sectionPath: secPath
        })
      } else {
        const orig = firstSeen.get(key)
        duplicates.push({
          name: item.name,
          url: item.url,
          sectionId: sec.id,
          sectionPath: secPath,
          keepName: orig.name,
          keepSectionPath: orig.sectionPath,
          selected: true
        })
      }
    }
  }

  return duplicates
}

/**
 * 浏览器并发连通性扫描（使用 no-cors 探测网络/DNS/超时异常）
 */
export async function scanBrokenLinks(sections, {
  deletedSet = new Set(),
  concurrency = 12,
  timeoutMs = 6000,
  signal,
  onProgress
} = {}) {
  const queue = []
  for (const sec of sections) {
    const secPath = sec.path && sec.path.length ? sec.path.join(' / ') : sec.title
    for (const item of sec.items) {
      if (!deletedSet.has(item.url)) {
        queue.push({
          name: item.name,
          url: item.url,
          sectionId: sec.id,
          sectionPath: secPath
        })
      }
    }
  }

  const total = queue.length
  let done = 0
  let cursor = 0
  const broken = []

  const checkOne = async (entry) => {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort('timeout'), timeoutMs)
    const onParentAbort = () => ctrl.abort('cancelled')
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer)
        return
      }
      signal.addEventListener('abort', onParentAbort, { once: true })
    }

    try {
      await fetch(entry.url, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: ctrl.signal
      })
    } catch (err) {
      if (signal?.aborted) return
      const isTimeout = err?.name === 'AbortError' || ctrl.signal.reason === 'timeout'
      broken.push({
        ...entry,
        reason: isTimeout ? '连接超时' : '无法访问 / DNS 或连接失败',
        selected: true
      })
    } finally {
      clearTimeout(timer)
      if (signal) signal.removeEventListener('abort', onParentAbort)
      done++
      if (typeof onProgress === 'function') {
        onProgress(done, total, broken.length)
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, total) }, async () => {
    while (cursor < total) {
      if (signal?.aborted) break
      const idx = cursor++
      await checkOne(queue[idx])
    }
  })

  await Promise.all(workers)
  return broken
}
