// ============================================================
// 手机 / 移动端 sing-box 节点注入脚本（singbox-mobile.js）
//
// 和软路由版的关系：
//   - 软路由版：singbox-template.js（保持原样，不要动）
//   - 手机版  ：本文件，配合 02-mobile.json 模板使用
//   两者互不影响，可以同时存在，各自贴进各自 SubStore 组合的脚本里。
//
// 相比软路由版改了什么（都是手机 / SFA 上会踩的坑）：
//   1. endpoints 不再混进 outbounds，单独写回 config.endpoints
//      —— 机场带 WireGuard 等 endpoint 节点时，旧写法会让内核加载失败
//         （outbounds 里不认 endpoint 的字段）
//   2. 节点 tag 去重，并避开模板里已占用的 tag（默认代理/自动选择/…）
//      —— 机场出现重名节点时，旧写法会让内核报 duplicate tag 直接起不来
//   3. 信息节点过滤规则收窄：不再用「直连 / 免费」这种容易误杀正经节点的词，
//      只过滤流量/到期/官网/订阅这类信息伪节点；名字正好叫「直连 / DIRECT」
//      的伪节点单独精确排除（「香港直连 03」这种正经节点不受影响）
// ============================================================

log('🚀 开始（手机版）')

// ---------- 1. 取模板 ----------
const _files = typeof $files !== 'undefined' ? $files : []
const SRC = $content || _files[0] || ''

if (!SRC || !String(SRC).trim()) {
  throw new Error(
    '拿不到模板内容。这个脚本需要组合的 url 指向你的 JSON 模板（如 02-mobile.json），' +
    'SubStore 会把该 url 的内容作为 $content 传入。如果 url 为空或是非 JSON 内容，脚本无法工作。'
  )
}

let config
try {
  config = (ProxyUtils.JSON5 || JSON).parse(SRC)
} catch (e) {
  throw new Error(`模板不是合法 JSON：${e.message ?? e}`)
}
log(`模板解析成功，现有 outbounds ${(config.outbounds || []).length} 个`)

// ---------- 2. 取节点 ----------
const SUB_NAME = '组合'
let rawOutbounds = []
let rawEndpoints = []
try {
  const raw = await produceArtifact({
    name: SUB_NAME,
    type: 'collection',
    platform: 'sing-box',
    produceOpts: { 'include-unsupported-proxy': false },
  })
  const d = JSON.parse(raw)
  rawOutbounds = d.outbounds ?? []
  rawEndpoints = d.endpoints ?? []
  log(`读取「${SUB_NAME}」成功：${rawOutbounds.length} 个 outbound，${rawEndpoints.length} 个 endpoint`)
} catch (e) {
  throw new Error(`读取「${SUB_NAME}」失败：${e.message ?? e}`)
}
if (!rawOutbounds.length && !rawEndpoints.length) {
  throw new Error(`「${SUB_NAME}」里没有节点，请检查这个组合订阅`)
}

// ---------- 3. 信息伪节点判定（按原始名字，改名之前判断） ----------
// 只过滤机场的「信息伪节点」（流量/到期/官网/订阅等），
// 不再用「直连 / 免费」这种容易误杀正经节点的词。
const R_ALL = String.raw`^(?!.*(?:官网|剩余|流量|套餐|到期|订阅|客服|重置|距离下次|Expire|Traffic|ExpireDate|\d+(?:\.\d+)?\s*(?:GB|MB|TB))).*`
const INFO_RE = new RegExp(R_ALL, 'i')
const EXCLUDE_EXACT = /^(?:直连|direct|reject)$/i

// nodes 只用来取全部 tag（做空组兜底），不会整批写进 outbounds
const nodes = [...rawOutbounds, ...rawEndpoints]

const skipped = new Set()
for (const n of nodes) {
  const orig = String(n.tag ?? '').trim()
  if (!orig || EXCLUDE_EXACT.test(orig) || !INFO_RE.test(orig)) skipped.add(n)
}
if (skipped.size) log(`⏭ 跳过 ${skipped.size} 个信息伪节点`)

// ---------- 4. 节点 tag 去重 + 避开模板已占用的 tag ----------
const used = new Set()
for (const ob of config.outbounds || []) if (ob.tag) used.add(ob.tag)
for (const ep of config.endpoints || []) if (ep.tag) used.add(ep.tag)

function uniqueTag(node) {
  const base = String(node.tag ?? '').trim() || 'node'
  let tag = base
  let i = 2
  while (used.has(tag)) tag = `${base} (${i++})`
  used.add(tag)
  node.tag = tag
  return tag
}
for (const n of rawOutbounds) uniqueTag(n)
for (const n of rawEndpoints) uniqueTag(n)

// ---------- 5. 注入 ----------
// 现在只保留两个组：自动选择（url-test）和手动选择（select）
const RULES = [
  ['自动选择', INFO_RE],
  ['手动选择', INFO_RE],
]

for (const ob of config.outbounds || []) {
  const hit = RULES.find(([name]) => name === ob.tag)
  if (!hit) continue
  const tags = nodes.filter(n => !skipped.has(n) && hit[1].test(n.tag)).map(n => n.tag)
  ob.outbounds = tags
  log(`🕳 ${ob.tag} 注入 ${tags.length} 个节点`)
}

// ---------- 5.5 空组兜底 ----------
// 任何空的 urltest / selector 都用全部可用节点，
// 避免模板新增了组但这里漏配 RULES 时出现空组，导致 sing-box 启动报 missing tags
for (const ob of config.outbounds || []) {
  if (ob.type !== 'urltest' && ob.type !== 'selector') continue
  if (!Array.isArray(ob.outbounds) || ob.outbounds.length === 0) {
    ob.outbounds = nodes.filter(n => !skipped.has(n)).map(n => n.tag)
    log(`⚠️ ${ob.tag} 为空，回退为全部节点`)
  }
}

// ---------- 6. 节点追加（outbound / endpoint 分开写） ----------
config.outbounds = [...(config.outbounds || []), ...rawOutbounds]
if (rawEndpoints.length) {
  config.endpoints = [...(config.endpoints || []), ...rawEndpoints]
}

// ---------- 7. 输出 ----------
$content = JSON.stringify(config, null, 2)
log(`🔚 完成：${config.outbounds.length} 个 outbound，${(config.endpoints || []).length} 个 endpoint（节点 ${nodes.length} 个）`)

function log(v) {
  console.log(`[📱 sing-box 手机版注入] ${v}`)
}
