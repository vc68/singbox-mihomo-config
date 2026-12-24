# sing-box / mihomo 配置模板

个人使用的代理内核配置模板，配合 Sub-Store 使用。

**所有链接都可以直接一键复制。**

---

## 一、sing-box 模板（JSON）

### 1. 软路由模板（OpenWrt / momo）

用于软路由，API 监听 `0.0.0.0:9090`，面板目录 `/etc/sing-box/panel`。

```
https://gh-proxy.com/https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/01-router-empty.json
```

不带加速的原始地址：

```
https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/01-router-empty.json
```

---

### 2. 手机模板（sing-box app）

用于手机，API 只监听 `127.0.0.1:9090`，不带面板（app 自带 UI）。

> 2026-12-20 起手机模板做了移动端专项优化，配套注入脚本改用 `singbox-mobile.js`，详见第二十节。

```
https://gh-proxy.com/https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/02-mobile.json
```

不带加速的原始地址：

```
https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/02-mobile.json
```

---

### 3. 桌面模板（Windows / macOS）

用于电脑，API 只监听 `127.0.0.1:9090`，面板目录 `panel`（工作目录下）。

```
https://gh-proxy.com/https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/03-desktop.json
```

不带加速的原始地址：

```
https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/03-desktop.json
```

---

## 二、注入脚本

把机场节点填进模板的空策略组。**不修改** `clash_api` / `dns` / `route` / `inbounds`，这些全部由模板 JSON 决定。

仓库有两份注入脚本，按端选择：

| 脚本 | 适用 | 说明 |
|---|---|---|
| `singbox-mobile.js` | **手机**（配合 `02-mobile.json`） | 2026-12-20 新增，修掉 endpoints 混入 outbounds、重名 tag、伪节点误杀 3 个问题，详见第二十节 |
| `singbox-template.js` | 软路由 / 桌面（配合 `01` / `03` 模板） | 原版，未改动 |

手机（`singbox-mobile.js`）：

```
https://gh-proxy.com/https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/singbox-mobile.js
```

```
https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/singbox-mobile.js
```

软路由 / 桌面（`singbox-template.js`）：

```
https://gh-proxy.com/https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/singbox-template.js
```

```
https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/singbox-template.js
```

---

## 三、mihomo 合并模板

给 mihomo 内核用（Sub-Store 的 `mihomoConfig` 类型），包含 DNS 防泄露、TUN、分流规则。

```
https://gh-proxy.com/https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/mihomo-merge.yaml
```

不带加速的原始地址：

```
https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/mihomo-merge.yaml
```

---

## 四、怎么用（Sub-Store）

### 步骤 1：组合的 url 指向模板

在 Sub-Store 里，把组合的 `url` 改成上面「一、sing-box 模板」里对应的链接：

| 组合名 | 填哪个链接 |
|---|---|
| `momo singbox` | 01-router-empty.json |
| `singbox iphone` | 02-mobile.json |
| `singbox Windows` | 03-desktop.json |

### 步骤 2：处理步骤用「链接」模式

在组合的「处理步骤」里，第一个步骤选 **链接（link）** 模式，填对应端注入脚本的链接：

| 组合名 | 注入脚本 |
|---|---|
| `momo singbox` | `singbox-template.js` |
| `singbox iphone` | `singbox-mobile.js`（2026-12-20 起） |
| `singbox Windows` | `singbox-template.js` |

```
https://gh-proxy.com/https://raw.githubusercontent.com/vc68/singbox-mihomo-config/main/singbox-mobile.js
```

脚本会自动读取步骤 1 里那个模板，把节点填进去。

---

## 五、策略组结构

三份模板都是「空壳」，策略组里没有节点，节点由注入脚本填。

```
默认代理    selector → 自动选择 / 手动选择
自动选择    urltest  全部节点（自动测速）
手动选择    selector 全部节点（自己点）
GLOBAL      selector → 默认代理 / 自动选择 / 手动选择
直连        direct
```

> 2026-12-05 起精简：删掉 `漏网之鱼`、`新加坡自动`、`日本自动`、`美国自动`、`谷歌相册`、`ChatGPT`、`Gemini`，面板上只剩「默认代理」一个可选入口，进去再挑「自动选择 / 手动选择」。详见第十二节。
>
> 2026-12-17 起：`默认代理` / `GLOBAL` 组里移除 `直连` 选项，`直连` outbound 保留（规则仍引用），面板「Direct / 直连」模式不受影响。详见第十九节。

---

## 六、注意事项

1. **模板必须配合注入脚本使用**。单独用模板，策略组是空的，sing-box 启动会报 `missing tags`。

2. **机场域名规则**：`liangxin.xyz` / `pqjc.site` / `xn--cp3a08l.com` 走「自动选择」，DNS 走国内 DoH。
   这样拉订阅时不会因为某个节点挂掉而失败。

3. **面板文件不包含在本仓库**。需要自己放置：
   - 软路由：`/etc/sing-box/panel`（zashboard 在根，官方面板在 `dashboard/` 子目录）
   - 桌面：sing-box 工作目录下的 `panel/`

4. **本仓库不包含任何节点信息**（地址、密码、uuid 都没有）。节点是运行时由脚本从你的机场订阅里读出来注入的，所以公开仓库是安全的。

---

## 七、文件清单

| 文件 | 说明 |
|---|---|
| `01-router-empty.json` | 软路由模板 |
| `02-mobile.json` | 手机模板（2026-12-20 起移动端专项优化，配 `singbox-mobile.js`） |
| `03-desktop.json` | 桌面模板 |
| `singbox-mobile.js` | 手机端节点注入脚本（配合 `02-mobile.json`） |
| `singbox-template.js` | 节点注入脚本（软路由 / 桌面） |
| `mihomo-merge.yaml` | mihomo 合并模板 |
| `README.md` | 本文件 |

---

## 八、IPv6 已关闭（2026-10-27 更新）

三份 sing-box 模板统一改为 **IPv4-only**。原因：原先 `dns.strategy` 是 `prefer_ipv4`，它只是「优先」用 IPv4，**AAAA 记录照样会解析并返回给应用**，应用拿到 IPv6 地址后自行发起连接，进 TUN 后按规则走「直连」出口，于是出现「解析成功但 IPv6 直连失败 / 卡住等超时」。

| 位置 | 改前 | 改后 |
|---|---|---|
| `dns.strategy` | `prefer_ipv4` | `ipv4_only` |
| `inbounds[tun].address` | `172.19.0.1/30` + `fdfe:dcba:9876::1/126` | 仅 `172.19.0.1/30` |
| `outbounds[直连].domain_resolver` | `"dns-cn"` | `{"server":"dns-cn","strategy":"ipv4_only"}` |
| `route.default_domain_resolver` | `{"server":"dns-cn"}` | 追加 `"strategy": "ipv4_only"` |

效果：

- DNS 不再返回 AAAA，应用拿不到 IPv6 地址，从根上不再发起 IPv6 连接；
- 代理不再接管 IPv6 流量（TUN 无 IPv6 地址），日志里不会再有 IPv6 直连失败的报错；
- 节点域名解析同样只取 IPv4，避免连节点时踩 IPv6 的坑；
- `route_exclude_address` 里的 `fc00::/7`、`fe80::/10` **保留**，局域网 IPv6 设备仍可直连访问。

需要恢复 IPv6 时反向改回即可：`dns.strategy` 改 `prefer_ipv4`，并把 `fdfe:dcba:9876::1/126` 加回 tun 的 `address`。

改动已用 `sing-box check`（v1.14.3）校验通过。

> **2026-12-20 更新**：仅手机模板 `02-mobile.json` 的 TUN 加回了 IPv6 地址 `fdfe:dcba:9876::1/126`（防止手机网络下 IPv6 流量绕过 VPN），`dns.strategy` / `domain_resolver` 仍是 `ipv4_only`，不会重现本节说的 AAAA 问题。软路由 / 桌面模板保持本节状态不变。详见第二十节。

---

## 九、显式标注 action（2026-10-30 更新）

三份模板的 DNS 规则和路由规则统一补上了 `action: "route"` 显式声明（每份 5 条 DNS + 9 条路由，共 14 处）。

**原因**：`dns.rules[].server`、`dns.rules[].rewrite_ttl`、`route.rules[].outbound` 自 **sing-box 1.11.0 起均已弃用**，官方迁移方向是把这些字段放进 Rule Action（`action: "route"` + 对应字段）。不写 `action` 时内核默认按 `route` 处理，因此**本次改动语义完全等价、零功能变更**（已验证：去掉显式 `action` 后与原文件逐字节相同）。

**版本约束**：本套配置要求 **sing-box ≥ 1.14.0**，因为用到 `action: "evaluate"`、`match_response`、`dns.timeout`、`dns_mode`（均为 1.14.0 引入）。低于该版本会直接报 `unknown DNS rule action` 启动失败。

**校验**：三份模板均已用 `sing-box check`（v1.14.4）通过。注意校验前必须先填入节点，否则会报 `initialize outbound[N]: missing tags`，这是空模板的固有行为，不是配置错误。

---

## 十、国内视频/直播 CDN 直连 + 拦截虎牙 PCDN（2026-11-16 更新）

### 实测数据（不是推测）

在 Windows PC（192.168.2.115）+ 软路由（192.168.2.100，sing-box 1.14.4）上抓的真实连接：

| 观测项 | 实测值 |
|---|---|
| 虎牙所有连接的分流结果 | `rule_set=geoip-cn => route(直连)`，**无一条走代理** |
| 播放器日志 | `use_p2p:1 use_xp2p:0 use_pcdn:1 has_used_pcdn:1` |
| 拉流地址 | `flvurl: http://hs.flv.huya.com/...`（官方 CDN）<br>`p2purl: http://hs.p2p.huya.com/huyalive`（PCDN，优先使用） |
| P2P 节省率 | **99.3%**（即 99.3% 的流量走 PCDN） |
| 当前 P2P 节点数 | 46 ~ 55 个 |
| PCDN 实时速率 | **116 KB/s**（0.93 Mbps） |
| 官方 CDN 实时速率 | 156 KB/s（1.25 Mbps，实时码率） |
| 实测 PCDN 数据端口 | `3093 / 7701 / 4481 / 1461 / 20006 / 20100 / 20103 / 20469 / 22067 / 2481 / 3444` |
| `hs.p2p.huya.com` 解析 | CNAME → `volcfcdndvs.com` → `volclivedvs.com`（**火山引擎 CDN**）→ `116.153.42.191` 等 |

结论：**代理配置与直播卡顿无关**。真正的原因是 PCDN 供流不足，以及（在弱机上）解码积压。

### 根因一：直播 CDN 域名被「从代理出口」解析

`dns.rules` 里不在 `geosite-cn` 的域名会走 `evaluate → dns-remote`，而 `dns-remote` 的 `detour` 是「默认代理」，即**经代理问 1.1.1.1**。直播 CDN 域名（`*.szbdyd.com`、`*.mcdn.bilivideo.cn`、`*.hycdn.cn`、`*.huyacdn.com`）都不在 `geosite-cn` 里，CDN 会按查询来源就近调度，从海外出口查回来的是**海外节点 IP**，`match_response geoip-cn` 判定失败，客户端拿着海外 IP 去连，绕一圈回国。

> 注意：TUN 是三层入站，应用先解析再发连接，目标地址本来就是 IP，`geoip-cn` 规则是生效的。问题不在「规则没匹配上」，而在「IP 本身被判成了境外」。

### 根因二：虎牙 PCDN（不是传统 P2P）

播放器优先用 `http://hs.p2p.huya.com/huyalive` 拉流，实测 **99.3% 的流量走 PCDN 边缘节点**（火山引擎 / PPIO / 星域那类）。日志里 `P2P 卡比`、`补片有效率 92.86%` 说明约 7% 的补片失败。

**关键：PCDN 端口是动态的**（实测 3093、7701、4481、20006、20100、20469……），所以**按固定端口拦截（比如 7784）无效**，必须从**调度域名**下手。

### 改动清单

| 文件 | 位置 | 改动 |
|---|---|---|
| 三份模板 | `dns.rules`，在 `clash_mode` 规则之前 | 新增：国内视频/直播 CDN 域名 → `dns-cn` |
| 三份模板 | `dns.rules`，紧跟上面那条之后 | 新增：`p2p.huya.com` → `predefined` + `NXDOMAIN` |
| 三份模板 | `route.rules`，`protocol: dns` 之后 | 新增：`p2p.huya.com` → `reject`（L7 兜底，靠 sniff 认域名） |
| 三份模板 | `route.rules`，在 `geosite-cn` 之前 | 新增：同一份 CDN 域名 → `直连` |
| `02-mobile.json` | `inbounds[tun].route_exclude_address` | 补 `100.64.0.0/10`（运营商 CGNAT 段） |

新增的 CDN 域名列表（三份模板一致）：

```
bilibili.com  bilivideo.com  bilivideo.cn  hdslb.com  acgvideo.com  szbdyd.com
biliapi.net   biliapi.com    douyu.com     douyucdn.cn  douyucdn.com
huya.com      huyacdn.com    hycdn.cn      msstatic.com  huya.biz
douyinvod.com douyincdn.com  pstatp.com    byteimg.com  snssdk.com
kuaishou.com  ks-cdn.com
```

### 三个必须注意的顺序 / 范围问题

1. **`p2p.huya.com` 的 NXDOMAIN 必须排在 `huya.com → dns-cn` 之前**，否则会被 `huya.com` 的 suffix 先命中，拦截失效。
2. **`p2p.huya.com` 的 `reject` 必须排在 `sniff` 之后**，否则目标还是裸 IP、认不出域名，规则匹配不到。
3. **绝对不要拦 `va.huya.com`**。它是 WebSocket 信令域名（`Config\netconfig.json` 里的 `*-ws.va.huya.com`），拦掉会断弹幕和 IM。

### 为什么没有放开 `resolve` 规则

`route.rules` 里 `{ "inbound": "mixed-in", "action": "resolve" }` 的限制是**正确且必要**的：TUN 是三层入站，应用先解析域名再发连接，进到 sing-box 时目标已经是 IP，`geoip-cn` 直接可匹配；只有 `mixed-in`（HTTP/SOCKS 的 CONNECT 带主机名）才需要先解析。放开到所有入站会让不在 `geosite` 里的被墙域名被 `dns-cn` 解析成污染 IP，再以 IP 形式交给代理，反而连不上。

### 影响面与回滚

- 三份模板的改动**全部是新增**规则，没有修改或删除任何原有规则；
- 新增域名都是国内 CDN，直连语义与原 `geosite-cn` 一致；
- `p2p.huya.com` 只影响虎牙的 PCDN 调度，不影响官方 CDN 拉流、弹幕、登录；
- 如果拦截后虎牙放不出来（客户端强依赖 PCDN、不肯回落），删掉 `route.rules` 里 `p2p.huya.com` 那条 `reject` 和 `dns.rules` 里的 `NXDOMAIN` 即可，其它改动不受影响。

### 校验

三份模板均通过 `sing-box check`（v1.14.3）。校验方法：先给空策略组填入任一节点，并临时移除仅 Linux 支持的 `auto_redirect`（Windows 上无法校验），否则会报 `missing tags` / `auto_redirect is only supported on Linux`。

---

## 十一、ChatGPT / Gemini 独立分流 + 手动选节点（2026-12-01 更新）

> ⚠️ **本节内容已在 2026-12-05 整体回退**（sing-box 侧），保留仅作历史记录。原因见第十二节。

### 改动清单

| 文件 | 位置 | 改动 |
|---|---|---|
| 三份 sing-box 模板 | `outbounds` | 新增 `ChatGPT`、`Gemini` 两个 `selector`（排在「谷歌相册」之后） |
| 三份 sing-box 模板 | `outbounds[GLOBAL]` | 列表里补上这两个组 |
| 三份 sing-box 模板 | `route.rules` | 在 `icmp` 之后、谷歌相册域名规则之前，插入 4 条 AI 路由规则 |
| 三份 sing-box 模板 | `route.rule_set` | geosite 那条远程规则集的 `tag` 里追加 `geosite-openai`、`geosite-google-gemini` |
| `singbox-template.js` | 注入阶段 | 新增 `APPEND_ALL`：给这两个组**保留预设项 + 追加全部节点** |
| `mihomo-merge.yaml` | `proxy-groups` | 新增 `🤖 ChatGPT`、`✨ Gemini`（`select` + `include-all`） |
| `mihomo-merge.yaml` | `rules` | 在 `RULE-SET,ai` **之前**插入 AI 规则 |
| `mihomo-merge.yaml` | `rule-providers` | 新增 `openai_domain`、`gemini_domain` |

### 策略组长什么样

两个组都是**手动选择**（sing-box `selector` / mihomo `select`），不是 `urltest`：

```
ChatGPT  selector → 默认代理 / 自动选择 / 新加坡自动 / 日本自动 / 美国自动 / 手动选择 / 直连
                 ↓ 注入脚本再追加
                 + 每一个机场节点（直接列出来）
```

所以在面板上点一次节点就生效，不需要先进「手动选择」再选。选中结果会被记住（sing-box 靠 `experimental.cache_file`，mihomo 靠 `profile.store-selected`），重启不丢。

> 为什么还留着「自动选择 / 日本自动」这些？因为 ChatGPT / Gemini 对节点地区敏感（尤其 Gemini 对机房 IP 更挑），留着自动组可以在「懒得挑」和「必须挑」之间切换。

### 规则顺序（关键）

AI 域名全部属于境外域名，会被 `geosite-geolocation-!cn → 默认代理` 命中。**新增规则必须排在那条之前**，否则永远轮不到：

- sing-box：插在 `network: icmp` 之后、`photos.googleapis.com` 那条之前；
- mihomo：插在 `RULE-SET,ai,🚀 默认代理` 之前。

### 域名来源

| 服务 | 规则集 | 显式兜底域名 |
|---|---|---|
| ChatGPT | `geosite-openai` / `openai.mrs` | `chatgpt.com`、`openai.com`、`oaistatic.com`、`oaiusercontent.com`、`sora.com`、`openai.azure.com`、`chatgpt.livekit.cloud`、`openaicom-*.azurefd.net`、`openaicomproductionae4b.blob.core.windows.net`、`openaiapi-site.azureedge.net`、`production-openaicom-storage.azureedge.net` |
| Gemini | `geosite-google-gemini` / `google-gemini.mrs` | `gemini.google.com`、`gemini.google`、`bard.google.com`、`aistudio.google.com`、`makersuite.google.com`、`notebooklm.google.com`、`labs.google`、`deepmind.google`、`deepmind.com`、`generativelanguage.googleapis.com`、`aiplatform.googleapis.com`、`aisandbox-pa.googleapis.com`、`proactivebackend-pa.googleapis.com`、`geller-pa.googleapis.com`、`alkalimakersuite-pa.clients6.google.com`、`webchannel-alkalimakersuite-pa.clients6.google.com` |

规则集管「全」，显式域名管「稳」：规则集没跟上的新域名（OpenAI 换 CDN 很勤），靠显式列表兜住。

### 为什么 Gemini 组不写 `google.com`

写了 `google.com` 会把 Google 搜索、Gmail 一起拽进 Gemini 组，而且 `photos.googleapis.com` 那条「谷歌相册」规则会失效（相册上传又回到 Gemini 的节点上）。所以只列 Gemini 相关的具体子域，`googleapis.com` 也只列 `generativelanguage` / `aiplatform` 这几个。

### 校验

- 三份 sing-box 模板：`sing-box check`（v1.14.4）通过。校验前需给空组填入任一节点并去掉仅 Linux 支持的 `auto_redirect`，与之前各节做法一致。
- `mihomo-merge.yaml`：YAML 结构校验通过，10 个策略组 / 41 条规则 / 25 个 rule-provider，所有 `RULE-SET` 与组名引用均可解析。
- 新增的四个规则集地址（`geosite-openai.srs`、`geosite-google-gemini.srs`、`openai.mrs`、`google-gemini.mrs`）均返回 200。

### 回滚

删掉两个策略组 + 那 4 条路由规则 + `rule_set` 里追加的两个 tag 即可，其它规则不受影响。

---

## 十二、精简策略组：只留「默认代理」（2026-12-05 更新）

面板上能手动选的组太多，实际只用「默认代理 → 手动选择」。这一节把 sing-box 侧多余的组全部删掉，**回退第十一节**。

### 删除的 outbound

| 组 | 原类型 | 删除原因 |
|---|---|---|
| `漏网之鱼` | selector | 与「默认代理」功能重叠，`route.final` 直接用默认代理 |
| `新加坡自动` | urltest | 地区自动组，用不上 |
| `日本自动` | urltest | 同上 |
| `美国自动` | urltest | 同上 |
| `谷歌相册` | selector | 组内只有「直连」一项，等于多余的一层 |
| `ChatGPT` | selector | 独立分流组，流量交给默认代理即可 |
| `Gemini` | selector | 同上 |

### 保留的 outbound

```
默认代理  selector → 自动选择 / 手动选择 / 直连
自动选择  urltest  全部节点
手动选择  selector 全部节点
GLOBAL    selector → 默认代理 / 自动选择 / 手动选择 / 直连
直连      direct
```

### 改动清单

| 文件 | 位置 | 改动 |
|---|---|---|
| 三份 sing-box 模板 | `outbounds` | 删除上表 7 个组；`默认代理`、`GLOBAL` 的 `outbounds` 列表同步收缩 |
| 三份 sing-box 模板 | `route.rules` | 删除 `geosite-openai`、`openai` 域名、`geosite-google-gemini`、`gemini` 域名共 4 条规则 |
| 三份 sing-box 模板 | `route.rules` | `photos.googleapis.com` 等 3 个相册域名：`谷歌相册` → `默认代理` |
| 三份 sing-box 模板 | `route.rule_set` | `tag` 列表去掉 `geosite-openai`、`geosite-google-gemini` |
| 三份 sing-box 模板 | `route.final` | `漏网之鱼` → `默认代理` |
| `singbox-template.js` | 注入阶段 | `RULES` 只剩 `自动选择` / `手动选择`；删除 `APPEND_ALL`（ChatGPT/Gemini 追加节点）与地区正则 |

### 必须一起改的引用（否则起不来）

1. **`route.final`**：原来指向 `漏网之鱼`，组删了不改会直接 `missing tags` 启动失败，改为 `默认代理`。
2. **`GLOBAL` / `默认代理` 的成员列表**：selector 里挂着已删除的 tag 同样会报 `missing tags`。
3. **谷歌相册域名**：原来 `outbound: "谷歌相册"`，组没了会报错，改为 **`默认代理`**。
   ⚠️ 注意不能改成 `直连`：模板里 `谷歌相册` 组虽然只写了 `["直连"]` 一项，但注入脚本的 `RULES` 里有一条 `['谷歌相册', R_ALL]`，**运行时会用全部节点覆盖这个列表**，实际走的是代理节点。改成直连等于让相册上传走墙内直连，直接打不开。
   现在相册域名跟随「默认代理」的当前选择；上传对节点挑的时候，把「默认代理」切到「手动选择」再挑节点即可。
4. **AI 规则**：`geosite-openai` / `geosite-google-gemini` 两条规则和对应的 `rule_set` tag 一起删。删掉后 ChatGPT / Gemini 域名会被后面的 `geosite-geolocation-!cn → 默认代理` 命中，**仍然走代理**，只是不再有独立分组。

### 范围说明

- 本次只改 **sing-box 侧**（三份模板 + 注入脚本）。
- `mihomo-merge.yaml` **未改**，里面仍有 `🇯🇵 日本节点`、`🇸🇬 新加坡节点`、`🖼️ 谷歌相册`、`🤖 ChatGPT`、`✨ Gemini`、`🐟 漏网之鱼`。需要同步精简时按同样思路删组 + 删对应 `rules` 行即可。
- 空组兜底逻辑（`4.5`）保留：任何空的 `selector` / `urltest` 仍会回退成全部节点，防止以后加组忘了配 `RULES`。

### 校验

- 三份模板 JSON 解析通过；所有 `outbounds` 成员、`route.rules[].outbound`、`route.final`、`dns.servers[].detour` 引用均可解析（无悬空 tag）。
- `singbox-template.js`：`node --check` 通过。
- 未跑 `sing-box check`（需填入节点 + 去掉 Linux 专属 `auto_redirect`），逻辑改动仅为删组与改引用。

---

## 十三、拦截 PCDN + 更换测速地址（2026-12-05 更新）

> ⚠️ **2026-12-24 更新：B 站 PCDN 拦截已移除**，改为 PCDN 直连，原因与改动见第二十一节。本节关于 PCDN 拦截的内容仅作历史记录。

> ⚠️ 本节里测速地址的选型结论已被**第十六节**取代：2026-12-15 起所有测速地址统一为 `https://cp.cloudflare.com/generate_204`。本节关于 `http://www.google.com/generate_204` 的说明保留作历史记录。

### 实测：B站视频确实走 PCDN

在 mihomo 内核（Nikki）上采样 36 秒，按连接实际下载字节统计：

| 主机 | 端口 | 流量占比 | 性质 |
|---|---|---|---|
| `xy180x97x222x54xy.mcdn.bilivideo.cn` | 8082 | **77.4%** | PCDN（主机名里编着 IP：180.97.222.54） |
| `mbf909o.edge.mountaintoys.cn` | 4483 | **19.2%** | PCDN（另一家厂商） |
| `bimp.hdslb.com` | 443 | 3.5% | 官方（上报统计） |

虎牙同一时段**没有**走视频 PCDN：`hs.flv.huya.com`（官方 FLV）稳定 0.55Mbps，`al-dm.p2p.huya.com` 只有 0.03MB（那是弹幕 P2P，不是视频）。

### 改动清单

| 文件 | 位置 | 改动 |
|---|---|---|
| `mihomo-merge.yaml` | `rules` 顶部 | 新增 3 条 `REJECT`：`bilivideo.cn`、`edge.mountaintoys.cn`、`bvc.bilivideo.com` |
| `mihomo-merge.yaml` | 4 个 `url-test` 组 | `url` 由 `https://www.gstatic.com/generate_204` 改为 `http://www.google.com/generate_204` |

### 为什么用 `bilivideo.cn` 而不是具体域名

`mcdn.bilivideo.cn`、`p2p.bilivideo.cn` 等 PCDN 域全在 **`.cn`** 下，而官方视频走 **`bilivideo.com`（`.com`）**。一条 `DOMAIN-SUFFIX,bilivideo.cn` 就能覆盖全部 PCDN 域，且不会误伤官方 CDN。

### 为什么测速地址必须用「国内不可达」的

`url-test` 的判定逻辑是「这个地址能不能通」——**如果测速地址在国内也能访问，那节点挂了、或者出口落到 DIRECT / 家宽落地，一样会返回 204 被判成「可用」，测速结果就失去意义**。

所以必须挑一个被墙的地址，只有真正能出境的节点才通过。

选用 `http://www.google.com/generate_204`：

- 国内 DNS 污染 + IP 阻断，直连必然失败，能准确区分「真能出去」和「假可用」；
- 返回 204 无 body，开销最小；
- 明文 HTTP，比 HTTPS 少一次 TLS 握手，测出来的延迟更接近纯网络 RTT；
- 是 Clash / mihomo 生态最常用的地址，各家面板都认。

列表里其他地址为什么不用：`cp.cloudflare.com`、`captive.apple.com`、`msftconnecttest.com`、`v2ex.com` 在国内都能直连；`http.cat`、`httpbin.org` 也不稳定被墙。Facebook / Twitter 那两条同样被墙，但需要 HTTPS 且部分节点会撞到反爬，不如 Google 这条干净。

### 注意事项

1. **位置必须在 `RULE-SET,cn_domain,DIRECT` 之前**。这些是国内域名，排在后面会被 `cn_domain` 先命中走直连，`REJECT` 永远轮不到。
2. **不要拦 `bilivideo.com`**（官方 CDN），只拦 `.cn` 和 `bvc.bilivideo.com`。
3. **不要拦 `va.huya.com`**（WebSocket 信令），拦了弹幕和 IM 全断。
4. 拦截后播放器会收到 RST，自动回落到官方 CDN。个别冷门高清视频官方节点带宽不足时可能变慢，这是拦 PCDN 的固有代价。
5. Sub-Store 会自动拉取本仓库的更新，推上来之后在 Nikki 里点「更新订阅」即可生效，不需要手工同步。

### 验证

```sh
# 播放 B站视频后，PCDN 连接数应为 0
curl -s http://192.168.2.100:9090/connections | grep -o "mcdn\.bilivideo\.cn" | wc -l

# 官方 CDN 应占大头
curl -s http://192.168.2.100:9090/connections | grep -o "cn-[a-z0-9-]*\.bilivideo\.com" | head
```
---

## 十四、精简 mihomo 策略组（2026-12-06 更新）

> ⚠️ 本节记录的是 2026-12-06 的中间状态，**已被第十五节取代**：`🇺🇸 美国手动` 和 `🔍 谷歌` 两个组随后也删掉了，谷歌全家桶统一并入「默认代理」。下面的内容保留作变更记录。

`mihomo-merge.yaml` 的策略组从 10 个精简到 5 个，只保留日常真正用到的。

### 现在的组结构

| 组 | 类型 | 说明 |
|---|---|---|
| 🚀 默认代理 | select | 所有非国内流量的出口（`MATCH` 落点），可选：自动选择 / 0.1倍率 / 美国手动 / DIRECT |
| ♻️ 自动选择 | url-test | 全部 91 个节点自动测速 |
| 🐌 0.1倍率节点 | url-test | 只挑名字带 `0.1` 的节点，26 个 |
| 🇺🇸 美国手动 | select | 28 个美国节点，手动挑，**谷歌专用** |
| 🔍 谷歌 | select | 谷歌全家桶入口，默认指向「美国手动」 |

### 删除的组

`🐟 漏网之鱼`、`🤖 ChatGPT`、`✨ Gemini`、`🖼️ 谷歌相册`、`🇯🇵 日本节点`、`🇸🇬 新加坡节点`、`🌐 全部节点`。

对应规则一并处理：ChatGPT / Gemini 的独立规则删除（改由 `RULE-SET,ai` 和谷歌组兜底），谷歌相册的三条域名合并进谷歌组。

### 谷歌全家桶统一走美国手动

规则放在 `cn_domain` 之前，命中顺序：

```
RULE-SET,google_domain  → 🔍 谷歌
RULE-SET,gemini_domain  → 🔍 谷歌
RULE-SET,youtube_domain → 🔍 谷歌
DOMAIN-SUFFIX google.com / googleapis.com / gstatic.com / googleusercontent.com
              googlevideo.com / ggpht.com / gvt1.com / gvt2.com / gvt3.com
              googleplay.com / withgoogle.com / android.com / photos.* → 🔍 谷歌
RULE-SET,google_ip      → 🔍 谷歌
```

`gvt1/gvt2/gvt3.com` 是 Google Play 下载实际走的域名，不在 `geosite:google` 里，所以额外写死。

### 注意

- 「默认代理」默认选中「自动选择」；想省钱可以在面板上切到「0.1倍率节点」。
- 「谷歌」组默认指向「美国手动」，美国节点全挂了可以临时切到「默认代理」。
- 机场订阅域名（`xn--cp3a08l.com` 等）固定走「自动选择」，避免手动指到挂掉的节点导致拉不到订阅。

---

## 十五、再精简 mihomo 策略组：只留三个（2026-12-13 更新）

`mihomo-merge.yaml` 的策略组从 5 个减到 3 个。谷歌全家桶不再单独分组，全部流量统一落「默认代理」。**回退第十四节**。

### 现在的组结构

| 组 | 类型 | 说明 |
|---|---|---|
| 🚀 默认代理 | select | 所有非国内流量的出口（`MATCH` 落点），可选：自动选择 / 0.1倍率节点 / DIRECT |
| ♻️ 自动选择 | url-test | 全部节点自动测速 |
| 🐌 0.1倍率节点 | url-test | 只挑名字带 `0.1` 的节点 |

「默认代理」的 `proxies` 同步改为 `[♻️ 自动选择, 🐌 0.1倍率节点, DIRECT]`。

### 删掉的组

| 组 | 原类型 | 删除原因 |
|---|---|---|
| 🇺🇸 美国手动 | select | 只为谷歌固定美国出口而存在，独立分组没必要；真要美国 IP，在「默认代理」里手动挑美国节点即可 |
| 🔍 谷歌 | select | 只是一层转发，直接落「默认代理」 |

### 规则怎么变的

原先指向「🔍 谷歌」的 19 条规则全部删除：

```
RULE-SET,google_domain / gemini_domain / youtube_domain / google_ip
DOMAIN-SUFFIX google.com / googleapis.com / gstatic.com / googleusercontent.com
              googlevideo.com / ggpht.com / gvt1.com / gvt2.com / gvt3.com
              googleplay.com / withgoogle.com / android.com / photos.*
```

删除后谷歌相关流量由 `RULE-SET,geolocation-!cn,🚀 默认代理` 和最后的 `MATCH,🚀 默认代理` 兜底，**行为等价**——原来也是走代理，只是多绕一层组。

`rule-providers` 里 `google_domain` / `gemini_domain` / `youtube_domain` / `google_ip` 四个定义**保留但不再被 rules 引用**。内核不会下载没被引用的规则集，不产生额外开销；将来想恢复独立谷歌分组，把规则行加回去即可。

### 注意

- 机场订阅域名（`xn--cp3a08l.com` 等）仍固定走「自动选择」，不受影响。
- PCDN 拦截规则位置未动，仍排在 `cn_domain` 之前。
- 原来「美国手动」是给谷歌商店 / Gemini 保美国 IP 的。现在默认代理若自动测速选到日本、香港节点，Gemini、Google Play 可能提示地区不支持——遇到这种情况在面板里把「默认代理」手动切到美国节点就行。

### 校验

`mihomo-merge.yaml`：**3 个策略组 / 28 条规则 / 25 个 rule-provider**。所有规则的目标（`REJECT`、`DIRECT`、`♻️ 自动选择`、`🚀 默认代理`）均可解析，无悬空引用。

---

## 十六、统一测速地址为 Cloudflare 204（2026-12-15 更新）

> ⚠️ 本节结论已被**第十七节**取代：`cp.cloudflare.com` 国内可直连，不满足「国内不可达」，测速地址已改为 `https://abs.twimg.com/robots.txt`。本节保留作变更记录。

### 背景

手动测速时发现「第一次测出来偏低、再点一次就变高甚至超时」，排查后确认主因不是测速地址，而是：204 单次采样无平均、批量测速并发挤占机场入口、被选中的节点在承载流量、后台定时测速撞车、机场侧限流。但测速地址本身也有两个问题，顺手一并解决：

- mihomo 之前用的是明文 `http://www.google.com/generate_204`：少算一次 TLS 握手导致数字虚低，且明文 80 端口容易被出口/机场劫持、插页返回 200，要么测出假低延迟要么直接判失败；
- sing-box 用 `https://www.gstatic.com/generate_204`、mihomo 用 `http://www.google.com/generate_204`，两边口径不一致，同一个节点在两个客户端上的数字不可比；
- 两边都指向 Google：出口到 Google 路由差或被 Google 风控（429 / 验证码）的节点会被误判成「不可用」，但它刷网页可能正常。

### 改动清单

| 文件 | 位置 | 改动 |
|---|---|---|
| `01-router-empty.json` | `outbounds[自动选择].url` | `https://www.gstatic.com/generate_204` → `https://cp.cloudflare.com/generate_204` |
| `02-mobile.json` | `outbounds[自动选择].url` | 同上 |
| `03-desktop.json` | `outbounds[自动选择].url` | 同上 |
| `mihomo-merge.yaml` | `♻️ 自动选择`、`🐌 0.1倍率节点` 两个 `url-test` 组的 `url` | `http://www.google.com/generate_204` → `https://cp.cloudflare.com/generate_204` |

### 为什么选 `https://cp.cloudflare.com/generate_204`

- **HTTPS**：计入 TLS 握手，数字更接近真实打开网页的首字节耗时，也不怕明文 80 被劫持插页；
- **中立**：Cloudflare anycast，出口到 Cloudflare 通常比到 Google 稳，被 Google 风控的出口 IP 不受影响，减少「节点其实能用却被判超时」的误杀；
- **204 无 body**：开销最小，且是 Cloudflare 官方 captive portal 检测端点，长期稳定；
- **两边统一**：sing-box 与 mihomo 用同一条地址，延迟数字可以直接对比。

### 取舍（与第十三节结论的冲突）

第十三节要求测速地址「国内不可达」，以防节点挂了 / 出口落到 DIRECT 时仍返回 204 被误判成「可用」。`cp.cloudflare.com` 在国内可以直连，**这条防「假可用」的性质就没有了**。这是本次为了 HTTPS + 中立 + 统一口径主动做的取舍：

- 对「节点能不能用」的判断，改由延迟数字本身是否异常偏低（个位数 ms 基本就是走了直连）来辅助识别；
- 如果以后更看重防「假可用」，把上面 5 处统一换回 `https://www.gstatic.com/generate_204`（HTTPS 且国内不可达）即可，其余不用动。

### 使用建议（配合本次改动）

- 204 只测延迟、不测带宽，且单次采样抖动大：测速时别开下载/视频，别连点「全部测速」，隔十几秒点一次单节点、取两三次的中位数看；
- 204 超时先当成「这次没测成」，换个时间再确认，别急着判节点死刑；
- `mihomo-merge.yaml` 里 `♻️ 自动选择` 和 `🐌 0.1倍率节点` 都是 `url-test`、`interval: 180`，等于每 3 分钟把全量节点测两遍，会与手动测速撞车；后续可考虑把其中一个改为 `select` 或加 `lazy: true`、拉长 `interval`（本次未改，保持最小改动）。

### 校验

- 三份模板 JSON 解析通过，`outbounds[自动选择].url` 均为 `https://cp.cloudflare.com/generate_204`；
- `mihomo-merge.yaml` 中已无 `google.com/generate_204` 残留，两个 `url-test` 组均为新地址；
- `singbox-template.js` 未引用测速地址，无需改动。

---

## 十七、测速地址改为 Twitter robots.txt（被墙、非 Google）（2026-12-15 更新）

### 为什么又换

第十六节把测速地址统一到了 `https://cp.cloudflare.com/generate_204`，但 `cp.cloudflare.com` **在国内可以直连**，不满足第十三节「测速地址必须国内不可达」的要求：节点挂了或出口落到 DIRECT 时它照样返回 204，会被误判成「可用」。实际使用中需要的是「只有真能出境的节点才通过」，且不用 Google 的地址。

### 改动清单

| 文件 | 位置 | 改动 |
|---|---|---|
| `01-router-empty.json` | `outbounds[自动选择].url` | `https://cp.cloudflare.com/generate_204` → `https://abs.twimg.com/robots.txt` |
| `02-mobile.json` | 同上 | 同上 |
| `03-desktop.json` | 同上 | 同上 |
| `mihomo-merge.yaml` | `♻️ 自动选择`、`🐌 0.1倍率节点` 两个 `url-test` 组的 `url` | 同上 |

### 为什么选 `https://abs.twimg.com/robots.txt`

- **国内不可达**：实测国内直连超时（`abs.twimg.com` 整域被墙），只有真正出境的节点才能拿到响应，能识别「假可用」；
- **非 Google**：Twitter/X 的静态资源域，不依赖 Google，也不会像 Google 那样对机房出口 IP 返回 429 / 验证码；
- **HTTPS + 极小纯文本**：约 60 字节静态文本，无重定向、无登录、无反爬，两个内核都认（sing-box 发 HEAD 不看状态码，mihomo 的 `url-test` 默认 `expected-status: "*"` 任何状态码都算通）；
- **稳定性**：`abs.twimg.com` 是 Twitter 自 2012 年沿用至今的静态资源 CDN 域（X 时代仍在用），`robots.txt` 是无鉴权静态文件；且因为两个内核都不校验状态码，即使将来该文件返回 404/403 也仍算「到达」，只有域名消失或证书失效才会失效，概率极低；
- **贴近实际用途**：常用 Twitter / Telegram / 谷歌相册，测通它基本等于「这个节点能到墙外」。

备选（同样被墙、非 Google，可随时替换）：`https://abs.twimg.com/favicon.ico`（同域图标，几 KB）、`https://telegram.org/favicon.ico`、`https://www.instagram.com/favicon.ico`、`https://www.wikipedia.org/favicon.ico`。

### 校验

- 三份模板 JSON 解析通过，`outbounds[自动选择].url` 均为 `https://abs.twimg.com/robots.txt`；
- `mihomo-merge.yaml` 中两个 `url-test` 组均为新地址，无 `cp.cloudflare.com` / `google.com/generate_204` 残留；
- `singbox-template.js` 未引用测速地址，无需改动。

---

## 十八、WorkBuddy 全部直连（2026-12-17 更新）

### 背景

软路由 sing-box 日志（`/tmp/log/momo/core.log`）持续报错：

```
ERROR connection: open connection to 43.169.32.91:443 using outbound/vless[赔钱🇯🇵 日本东京05-0.1倍 | 电信联通推荐]: unexpected HTTP response status: 503
```

来源是 Windows PC（192.168.2.115）上的 WorkBuddy 客户端：`www.workbuddy.ai` 解析到 `43.169.32.91`，该域不在 `geosite-cn` / `geoip-cn` 里，被 `geosite-geolocation-!cn → 默认代理` 送进日本节点，节点返回 503，导致 WorkBuddy 登录、配置拉取、对话全部变慢甚至失败（客户端日志大量 `rpc slow`，网络诊断 `packet-loss-detected 16%`）。

### 改动清单

| 文件 | 位置 | 改动 |
|---|---|---|
| 三份 sing-box 模板 | `dns.rules`，`query_type` 拒绝规则之后、机场域名规则之前 | 新增：WorkBuddy 域名 → `dns-cn` |
| 三份 sing-box 模板 | `route.rules`，机场域名规则之后、`ip_is_private` 之前 | 新增：WorkBuddy 域名 → `直连` |
| `mihomo-merge.yaml` | `rules`，机场订阅域名规则之后 | 新增 5 条 `DOMAIN-SUFFIX,...,DIRECT` |
| `mihomo-merge.yaml` | `dns.nameserver-policy` | 新增 5 个域名的国内 DoH 解析策略 |

新增域名（三份模板 + mihomo 一致）：

```
workbuddy.ai  workbuddy.cn  codebuddy.ai  codebuddy.cn  tgalileo.com
```

### 为什么是这几个域名

- `workbuddy.ai`：WorkBuddy 主 API / 登录 / 配置拉取（客户端日志里 `www.workbuddy.ai` 请求 1200+ 次），`domain_suffix` 一并覆盖 `www`、`static`、`staging` 等子域；
- `workbuddy.cn`：官网与静态资源（`www.workbuddy.cn`、`static.workbuddy.cn`）；
- `codebuddy.ai` / `codebuddy.cn`：客户端更新与开放平台 CDN（`download.codebuddy.ai` 93 次、`openplatform-cdn.codebuddy.cn`），WorkBuddy 与 CodeBuddy 同源，一并直连；
- `tgalileo.com`：WorkBuddy 客户端埋点 / 遥测（`sg.tgalileo.com` → `43.156.86.196`、`tgalileo.com` → `43.129.115.113`，腾讯 Galileo 统计 SDK）。这两个 IP 原先也走日本节点并持续报 503，补上后 WorkBuddy 相关连接不再走代理。

### 为什么 DNS 也要改

只改路由不改 DNS 不够：`workbuddy.ai` 不在 `geosite-cn`，DNS 会走 `evaluate → dns-remote`（`detour` 是「默认代理」，经代理问 1.1.1.1），既慢又可能拿到海外调度 IP。把 DNS 也指到 `dns-cn` 后，解析走国内 DoH（223.5.5.5 直连），拿到国内可达的真实 IP（实测 `43.169.32.91`，TCP 12ms）。

### 规则顺序（关键）

1. 路由规则必须排在 `geosite-geolocation-!cn → 默认代理` **之前**，否则会被先命中走代理；
2. 必须排在 `sniff` 之后（`sniff` 本来就在最前面），TUN 是三层入站，靠 sniff 识别 TLS SNI / HTTP Host 才能匹配到域名；
3. 放在 `ip_is_private` 之前只是就近归类，不影响语义。

### 影响面与回滚

- 只新增规则，没有修改或删除任何原有规则；
- 仅影响这几个域名的 DNS 与路由，其它域名分流不变；
- 回滚：删掉三份模板里新增的 DNS 规则、路由规则，以及 mihomo 里对应 5 条 `DOMAIN-SUFFIX` 和 `nameserver-policy` 即可。

### 校验

- 三份模板 JSON 解析通过，`dns.rules` / `route.rules` 各含 1 条 WorkBuddy 规则；
- `mihomo-merge.yaml` 新增 5 条 `DIRECT` 规则和 5 条国内 DoH 策略，缩进与相邻条目一致；
- `singbox-template.js` 不改动（注入脚本不碰 `dns` / `route`）。

---

## 十九、策略组移除「直连」选项（2026-12-17 更新）

### 改动清单

| 文件 | 位置 | 改动 |
|---|---|---|
| 三份 sing-box 模板 | `outbounds[默认代理].outbounds` | 删除 `"直连"`，只剩 `自动选择 / 手动选择` |
| 三份 sing-box 模板 | `outbounds[GLOBAL].outbounds` | 删除 `"直连"`，只剩 `默认代理 / 自动选择 / 手动选择` |
| `mihomo-merge.yaml` | `proxy-groups[🚀 默认代理].proxies` | 删除 `DIRECT` |

### 不影响面板里的「直连」模式

`直连` **outbound 本身保留**（没有删），所以：

- **面板切「Direct / 直连」模式不受影响**：走的是路由规则 `clash_mode: Direct → outbound: 直连`，DNS 侧是 `clash_mode: Direct → dns-cn`，都不依赖策略组里的选项；
- 所有分流规则里指向 `直连` 的目标（`ip_is_private`、`geosite-private`、`geosite-cn`、`geoip-cn`、WorkBuddy 域名等）照常工作；
- `默认代理` / `GLOBAL` 组仍然非空（`singbox-template.js` 注入后 `自动选择`、`手动选择` 都有节点），不会触发 `missing tags`；
- mihomo 的 `DIRECT` 是内置代理，规则里的 `DIRECT` 目标与全局 `direct` 模式同样不受影响。

**唯一变化**：在面板的下拉列表里不能再把 `默认代理` / `GLOBAL` 手动指到 `直连` 这一项；需要全直连时用面板顶部的「Direct / 直连」模式即可。

### 校验

- 三份模板 JSON 解析通过，`默认代理` 组为 `["自动选择","手动选择"]`，`GLOBAL` 组为 `["默认代理","自动选择","手动选择"]`，`直连` outbound 仍存在且 `clash_mode: Direct` 规则仍指向它；
- `mihomo-merge.yaml` 中 `🚀 默认代理` 组为 `[♻️ 自动选择, 🖐 手动选择, 🐌 0.1倍率节点]`，规则里的 `DIRECT` 目标保持不变。

---

## 二十、手机端专项优化（2026-12-20 更新）

### 背景

用 `sing-box check`（v1.14.10）对 `02-mobile.json` 和注入脚本做了一轮体检，并用 Node 模拟 SubStore 环境跑了脚本。配置主体（DNS 防污染、分流顺序、PCDN 拦截）没问题，发现两类问题：

1. **注入脚本的 Bug**（`singbox-template.js` 在手机上会踩）：
   - 机场返回的 `endpoints`（如 WireGuard）被合并进 `config.outbounds`，内核直接报 `outbounds[N].address: json: unknown field "address"` 起不来；
   - 机场有重名节点时不报错、直接生成重复 tag，内核报 `duplicate outbound/endpoint tag` 起不来；
   - 伪节点过滤正则里有 `直连` / `免费` / `GB`，会把「香港直连 03」这类正经节点误杀。
2. **移动端参数不合适**：DNS 超时 2s 偏紧、`rewrite_ttl: 1` 每秒重查、`sniff.timeout` 100ms 偏短、urltest 3 分钟测全部节点费电；TUN 只有 IPv4 地址，有 IPv6 的网络下 IPv6 流量会绕过 VPN。

软路由 / 桌面模板和 `singbox-template.js` **一律不动**，只给手机做一份独立方案。

### 改动清单

| 文件 | 位置 | 改动 |
|---|---|---|
| `singbox-mobile.js` | 新增 | 手机端注入脚本，修掉上面 3 个 Bug |
| `02-mobile.json` | `inbounds[tun].address` | 加回 `fdfe:dcba:9876::1/126`（仅手机） |
| `02-mobile.json` | `dns.rules`，`query_type` 拒绝之后 | 新增：`lan / local / localdomain / home.arpa / internal / localhost` → `predefined` NXDOMAIN |
| `02-mobile.json` | `dns.timeout`、Global 规则、`evaluate` 规则 | `2s` → `3s` |
| `02-mobile.json` | `dns.rules` 最后一条 `match_response` | `rewrite_ttl` `1` → `60` |
| `02-mobile.json` | `route.rules` 的 `sniff` 规则 | `timeout` `100ms` → `300ms` |
| `02-mobile.json` | `outbounds[自动选择]` | `interval` `3m` → `10m` |
| `02-mobile.json` | `route.rules`，WorkBuddy 直连之后 | 新增：`connectivitycheck.gstatic.com` / `connectivitycheck.android.com` / `clients3.google.com` → `直连` |
| `02-mobile.json` | `route.rules` | 删除冗余的 `photos.googleapis.com / photos.google.com / photoslibrary.googleapis.com → 默认代理`（已被 `geosite-geolocation-!cn` 覆盖） |

`singbox-mobile.js` 相对 `singbox-template.js` 的 3 处修复：

| 问题 | 旧写法 | 新写法 |
|---|---|---|
| endpoints 混入 outbounds | `nodes = [...outbounds, ...endpoints]` 全塞进 `config.outbounds` | outbound / endpoint 分开，endpoint 写回 `config.endpoints` |
| 重名 / 撞名 tag | 直接注入 | 先 `uniqueTag()`：重名加 ` (2)` 后缀，并避开模板已占用的 tag（`直连` 等） |
| 伪节点误杀 | 正则含 `直连` / `免费` / `GB` | 正则只留 `官网/剩余/流量/套餐/到期/订阅/客服/重置/距离下次/Expire/Traffic/ExpireDate/数字+GB`；名字**正好**是 `直连 / DIRECT / REJECT` 的单独精确排除 |

### 为什么手机要加回 IPv6 地址（和第八节不冲突）

第八节关 IPv6 的原因是 `prefer_ipv4` 下 AAAA 照样返回，应用拿到 IPv6 去连会失败 / 卡住。这次只把 **TUN 的 IPv6 地址**加回来，`dns.strategy` 和两处 `domain_resolver` 仍是 `ipv4_only`，sing-box 的 DNS 不会返回 AAAA，那个问题不会重现。

加回来的目的：手机网络普遍有 IPv6，TUN 只有 IPv4 时，自带 DoH 的应用（Chrome 安全 DNS 等）或硬编码 IPv6 的连接会绕过 VPN 直连出去。加上 IPv6 地址后这些流量会进 TUN 按规则分流（国内 IPv6 → 直连，国外 → 代理）。软路由 / 桌面模板不受影响，仍是纯 IPv4 TUN。

### 为什么超时 / TTL / 嗅探 / 测速间隔要调

- **DNS 超时 2s → 3s**：`dns-remote` 是经代理问 1.1.1.1 的 DoH，移动网络叠加代理 RTT，首次握手 2s 容易超时失败；
- **`rewrite_ttl` 1 → 60**：TTL 1 秒会让客户端和缓存几乎每秒重查，配合 `optimistic` 后台持续刷新，费电费流量；
- **`sniff.timeout` 100ms → 300ms**：官方默认 300ms，弱网下 100ms 容易嗅探失败、域名识别不出来；
- **urltest `3m` → `10m`**：每轮会对全部节点发一次 HEAD 请求，手机上太频繁费电；
- **连通性检测直连**：`connectivitycheck.gstatic.com` 等落在 `geosite-geolocation-!cn`，代理异常时系统会误报「无网络」甚至自动切网；
- **本地域名 NXDOMAIN**：`.lan` 这类内网名字原先会被发到阿里 DoH 拿 NXDOMAIN，既泄露内网域名也解析不了。

### 没改的东西

- `GLOBAL` 组**没有**加回 `直连`：遵守第十九节的决定，需要全直连用面板的 Direct 模式；
- `icmp → 直连` 保留：安卓非 root 下 ping 仍可能不通，不影响正常使用（想 ping 通可改成 `action: "reject"` + `method: "reply"`）；
- `01-router-empty.json`、`03-desktop.json`、`singbox-template.js`、`mihomo-merge.yaml` 一律未动。

### 校验

- 用 Node 模拟 SubStore 全局（`$content` / `produceArtifact` / `ProxyUtils`）跑 `singbox-mobile.js`：7 个 outbound（含 2 个重名）+ 1 个 WireGuard endpoint + 3 个伪节点 → 跳过 3 个伪节点、重名自动改 `(2)`、endpoint 进 `config.endpoints`、tags 唯一；
- 脚本输出用 `sing-box check`（v1.14.10）通过；
- 模板单独校验仍只报 `initialize outbound[1]: missing tags`（空组，属预期）；
- 版本要求不变：**sing-box ≥ 1.14.0**（1.12 / 1.13 实测报 `dns.rules[N].timeout: json: unknown field "timeout"`）。

### 使用注意（手机端）

1. 手机组合的处理步骤改用 `singbox-mobile.js`，模板仍是 `02-mobile.json`；软路由 / 桌面组合继续用 `singbox-template.js`；
2. 首次启动建议在有网时进行，等远程 rule-set 下载完成（任一失败内核会启动失败，有缓存后不再致命）；
3. 安卓「私人 DNS」建议设为关闭或自动（配置里 853 端口是 reject 的）。

### 回滚

- 删掉 `singbox-mobile.js`，手机组合的处理步骤改回 `singbox-template.js`；
- `02-mobile.json` 从 `backup-20261220/02-mobile.json` 恢复，或按上面改动清单逐条反向改。

---

## 二十一、移除 B 站 PCDN 拦截（2026-12-24 更新）

### 原因

2026-12-24 实测发现：屏蔽 `bilivideo.cn`、`edge.mountaintoys.cn`、`bvc.bilivideo.com` 后，B 站很多视频的默认清晰度**只下发 PCDN 地址、没有官方 CDN 备用**（例如 `BV1EnUXzJEnn`、`BV1ocUQzVEa3`），m4s 请求全部 `ERR_NAME_NOT_RESOLVED`，播放器反复重试后报「网络状况异常，请刷新后重试」。少数视频虽然有 upos 备用（如 `BV1qyUHzaEG1`），播放器仍会先探测 PCDN，偶发同样报错。

结论：保留 PCDN 拦截会让部分视频无法播放，因此移除拦截，改为显式直连。

### 改动清单

| 文件 | 改动 |
|---|---|
| `01-router-empty.json` / `02-mobile.json` / `03-desktop.json` | 删除 `dns.rules` 中 3 域名的 `predefined NXDOMAIN` 规则；删除 `route.rules` 中 3 域名的 `reject` 规则；把 `edge.mountaintoys.cn`、`bvc.bilivideo.com` 加入 B 站 DNS 列表与直连列表（`bilivideo.cn` 原本就在） |
| `mihomo-merge.yaml` | 3 条 `DOMAIN-SUFFIX,...,REJECT` 改为 `DOMAIN-SUFFIX,...,DIRECT` |
| `README.md` | 新增本节，并在第十三节顶部加移除说明 |

虎牙 `p2p.huya.com` 的拦截保持不变。

### 注意

- PCDN 会占用上行带宽，速度也不一定比官方 CDN 稳，这是重新放开 PCDN 的代价。
- 若要恢复拦截：按第十三节把三条规则加回 `mihomo-merge.yaml` 和三个 JSON 的 DNS/路由规则（JSON 里同时把 `edge.mountaintoys.cn`、`bvc.bilivideo.com` 从 B 站直连列表移除）。
- 配套的「B站预取缓存」油猴脚本 v2 在 PCDN 放开后可正常命中/预取；不想用可执行 `localStorage.setItem('bili-prefetch','off')`。

### 验证

- 三个 JSON 用 `JSON.parse` 校验通过；
- 全仓库确认不再有 `bilivideo.cn` / `edge.mountaintoys.cn` / `bvc.bilivideo.com` 的 `REJECT` 或 `NXDOMAIN` 规则；
- 推送到 GitHub 后 Sub-Store 会自动拉取更新，在 Nikki / sing-box 客户端更新订阅并重启内核生效。
