const AGENT_CFG_KEY = 'webstack_agent_config'

export function loadAgentConfig() {
  try {
    const raw = localStorage.getItem(AGENT_CFG_KEY)
    if (raw) {
      return {
        baseUrl: 'https://api.openai.com/v1',
        apiKey: '',
        model: 'gpt-4o-mini',
        ...JSON.parse(raw)
      }
    }
  } catch (e) {}
  return {
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini'
  }
}

export function saveAgentConfig(cfg) {
  try {
    localStorage.setItem(AGENT_CFG_KEY, JSON.stringify(cfg))
  } catch (e) {}
}

/**
 * 从粘贴的文本中提取 URL 与可选标题
 */
export function parsePastedLinks(text) {
  const lines = (text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const results = []
  const seen = new Set()

  for (const line of lines) {
    const urlMatch = line.match(/https?:\/\/[^\s"'<>]+/i)
    if (!urlMatch) continue
    const url = urlMatch[0].replace(/[),.;]+$/, '')
    if (seen.has(url)) continue
    seen.add(url)

    // 尝试提取 URL 之外的文本作为名称
    const rest = line.replace(urlMatch[0], '').replace(/^[\s\-–:|]+|[\s\-–:|]+$/g, '').trim()
    let host = ''
    try {
      host = new URL(url).hostname.replace(/^www\./, '')
    } catch (e) {}

    results.push({
      url,
      name: rest || host || url,
      desc: host
    })
  }
  return results
}

/**
 * 解析浏览器导出的书签 HTML 文件（支持 Chrome / Edge / Firefox / Via）
 */
export function parseBookmarkHtml(htmlText, existingUrls = new Set()) {
  const doc = new DOMParser().parseFromString(htmlText || '', 'text/html')
  const anchors = Array.from(doc.querySelectorAll('a[href]'))
  const results = []
  const seen = new Set()
  let skippedDuplicate = 0

  for (const a of anchors) {
    const url = (a.getAttribute('href') || '').trim()
    if (!/^https?:\/\//i.test(url)) continue
    if (seen.has(url)) continue
    seen.add(url)

    if (existingUrls.has(url)) {
      skippedDuplicate++
      continue
    }

    let folder = ''
    const dl = a.closest('dl')
    if (dl && dl.previousElementSibling && dl.previousElementSibling.tagName === 'H3') {
      folder = dl.previousElementSibling.textContent.trim()
    }

    let host = ''
    try {
      host = new URL(url).hostname.replace(/^www\./, '')
    } catch (e) {}

    const name = a.textContent.trim() || host || url
    const desc = folder ? `${folder} · ${host}` : host

    results.push({ url, name, desc })
  }

  return { items: results, skippedDuplicate }
}

/**
 * 本地轻量规则兜底分类（未配置 API 时使用）
 */
export function localClassifyItem(item, leafCategories) {
  const text = `${item.name} ${item.url} ${item.desc || ''}`.toLowerCase()
  const rules = [
    { ids: ['ai-chat'], keys: ['openai', 'chatgpt', 'claude', 'gemini', 'deepseek', 'kimi', 'doubao', 'perplexity', 'poe.com', 'grok'] },
    { ids: ['ai-dev'], keys: ['agent', 'mcp', 'skill', 'cursor', 'copilot', 'openclaw', 'langgraph', 'dify', 'coze'] },
    { ids: ['ai-media'], keys: ['midjourney', 'stable-diffusion', 'runway', 'suno', 'tts', 'fal.ai', 'flux', 'sora', 'comfyui'] },
    { ids: ['dev-git'], keys: ['github.com', 'gitee.com', 'gitlab.com'] },
    { ids: ['dev-fe'], keys: ['vuejs', 'react', 'element-plus', 'tailwindcss', 'vite', 'typescript', 'css', 'mdn'] },
    { ids: ['dev-ops'], keys: ['cloudflare', 'vercel', 'docker', 'nginx', 'linux', 'ubuntu', 'aliyun', 'tencent', 'aws'] },
    { ids: ['dev-mac'], keys: ['macos', 'homebrew', 'mac', 'apple'] },
    { ids: ['dev-sec'], keys: ['ctf', 'reverse', 'magisk', 'root', 'hack', 'exploit', 'adb'] },
    { ids: ['net-ip'], keys: ['ipcheck', 'ping0', 'dnsleak', 'whoer', 'ip.skk', 'ippure', 'cleanip'] },
    { ids: ['net-proxy'], keys: ['proxy', 'sing-box', 'clash', 'vless', 'edgetunnel', 'airport'] },
    { ids: ['design-ui'], keys: ['dribbble', 'behance', 'figma', 'zcool', 'ui.cn'] },
    { ids: ['media-self'], keys: ['youtube', 'bilibili', 'tiktok', 'douyin', 'xiaohongshu'] },
    { ids: ['blog-comm'], keys: ['zhihu.com', 'juejin.cn', 'csdn.net', 'x.com', 'linux.do', 'v2ex'] },
    { ids: ['tool-doc'], keys: ['notion', 'feishu', 'pdf', 'ocr', 'markdown'] },
    { ids: ['tool-mail'], keys: ['mail', 'gmail', 'outlook', 'domain'] }
  ]

  const catIds = new Set(leafCategories.map((c) => c.id))
  for (const rule of rules) {
    if (rule.keys.some((k) => text.includes(k))) {
      const hit = rule.ids.find((id) => catIds.has(id))
      if (hit) return hit
    }
  }
  return leafCategories[0]?.id || ''
}

function extractJsonArray(raw) {
  const trimmed = (raw || '').trim()
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const jsonStr = fence ? fence[1].trim() : trimmed
  const start = jsonStr.indexOf('[')
  const end = jsonStr.lastIndexOf(']')
  if (start === -1 || end === -1) {
    throw new Error('模型未返回有效 JSON 数组')
  }
  return JSON.parse(jsonStr.slice(start, end + 1))
}

async function callChatApi(cfg, messages) {
  const base = (cfg.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '')
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.apiKey}`
    },
    body: JSON.stringify({
      model: cfg.model || 'gpt-4o-mini',
      temperature: 0.2,
      messages
    })
  })
  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`API 请求失败 (${res.status}): ${errText.slice(0, 160)}`)
  }
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}

export async function testAgentConnection(cfg) {
  if (!cfg.apiKey) {
    throw new Error('请先填写 API Key')
  }
  const reply = await callChatApi(cfg, [
    { role: 'user', content: '请只回复 OK' }
  ])
  return reply.trim() || 'OK'
}

/**
 * 智能归类新粘贴或上传的链接（支持大批量自动分批）
 */
export async function classifyNewLinks(items, leafCategories, cfg, onProgress) {
  if (!cfg.apiKey) {
    return items.map((it) => ({
      ...it,
      sectionId: localClassifyItem(it, leafCategories),
      reason: '本地规则匹配'
    }))
  }

  const catListText = leafCategories
    .map((c) => `- id: "${c.id}", 路径: "${c.path}"`)
    .join('\n')

  const BATCH_SIZE = 30
  const allResults = []

  for (let start = 0; start < items.length; start += BATCH_SIZE) {
    const batch = items.slice(start, start + BATCH_SIZE)
    const inputText = JSON.stringify(
      batch.map((it, idx) => ({ idx, name: it.name, url: it.url, desc: it.desc || '' }))
    )

    const prompt = `你是一个网址书签整理助手。请根据给定的【三级分类目录】和【待整理链接列表】，为每条链接选择最合适的分类 id，并优化站点名称（简短清晰）和一句话中文简介（不超过25字）。

【三级分类目录】
${catListText}

【待整理链接】
${inputText}

请严格返回 JSON 数组，不要输出多余说明，格式如下：
[
  {"idx": 0, "sectionId": "分类id", "name": "优化后名称", "desc": "一句话简介", "reason": "归类理由"}
]`

    const content = await callChatApi(cfg, [
      { role: 'system', content: '你只输出合法的 JSON 数组。' },
      { role: 'user', content: prompt }
    ])

    const parsed = extractJsonArray(content)
    const validIds = new Set(leafCategories.map((c) => c.id))
    const byIdx = new Map(parsed.map((x) => [x.idx, x]))

    batch.forEach((it, idx) => {
      const res = byIdx.get(idx) || {}
      const sid = validIds.has(res.sectionId)
        ? res.sectionId
        : localClassifyItem(it, leafCategories)
      allResults.push({
        url: it.url,
        name: (res.name || it.name || '').trim(),
        desc: (res.desc || it.desc || '').trim(),
        sectionId: sid,
        reason: res.reason || 'AI 智能归类'
      })
    })

    if (typeof onProgress === 'function') {
      onProgress(Math.min(start + BATCH_SIZE, items.length), items.length)
    }
  }

  return allResults
}

/**
 * 智能整理存量书签（返回需要调整分类的建议列表）
 */
export async function organizeExistingBookmarks(sourceItems, leafCategories, cfg) {
  if (!cfg.apiKey) {
    const suggestions = []
    for (const it of sourceItems) {
      const targetId = localClassifyItem(it, leafCategories)
      if (targetId && targetId !== it.sectionId) {
        suggestions.push({
          ...it,
          suggestedSectionId: targetId,
          reason: '本地关键词匹配',
          selected: true
        })
      }
    }
    return suggestions
  }

  const catListText = leafCategories
    .map((c) => `- id: "${c.id}", 路径: "${c.path}"`)
    .join('\n')

  const batch = sourceItems.slice(0, 35)
  const inputText = JSON.stringify(
    batch.map((it, idx) => ({
      idx,
      name: it.name,
      url: it.url,
      currentSectionId: it.sectionId
    }))
  )

  const prompt = `你是一个书签整理 Agent。请检查以下存量书签的 currentSectionId，如果某个书签放在别的分类更合适，请给出新的 suggestedSectionId；如果当前分类已经很合适，则保持原 id 或忽略。

【可用三级分类】
${catListText}

【待检查书签】
${inputText}

请严格返回需要移动的书签 JSON 数组（只返回建议移动的项）：
[
  {"idx": 0, "suggestedSectionId": "新分类id", "reason": "简短原因"}
]`

  const content = await callChatApi(cfg, [
    { role: 'system', content: '你只输出合法的 JSON 数组。' },
    { role: 'user', content: prompt }
  ])

  const parsed = extractJsonArray(content)
  const validIds = new Set(leafCategories.map((c) => c.id))
  const suggestions = []

  for (const r of parsed) {
    const orig = batch[r.idx]
    if (!orig) continue
    if (validIds.has(r.suggestedSectionId) && r.suggestedSectionId !== orig.sectionId) {
      suggestions.push({
        ...orig,
        suggestedSectionId: r.suggestedSectionId,
        reason: r.reason || 'AI 建议迁移',
        selected: true
      })
    }
  }
  return suggestions
}
