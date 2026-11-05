# 喜盟 · 生态联动 卡片规范

> 沐燊 2026-11-05 定稿。本文给以后新增合作方时照着做。

## 一、数据结构

全部数据在 `src/data/ecoBrands.js`，导出：

```js
import { ecoBrands, findEcoBrand } from '../data/ecoBrands'
```

每条字段：

| 字段 | 说明 |
|---|---|
| `id` / `slug` | 唯一标识，slug 用于路由 `/eco/:slug` |
| `title` | 卡片标题（品牌名） |
| `badge` | 角标，**2 字以内**（人设/增长/共创/数字/皮肤/联盟） |
| `seal` | 兜底印章字（无封面图时用） |
| `sub` | 卡片副标题（1~2 行，卡面显示） |
| `cover` | 封面图路径 `/eco-brands/<slug>.jpg` |
| `org` / `site` | 机构名 / 域名（**只写品牌方给的**） |
| `tagline` / `intro` / `services` | 详情页文案，**只写品牌方给的**；没给就留空数组，页面会自动不渲染该区块 |
| `gradient` | 卡片底部品牌色条 |
| `link` | 外部链接 |
| `direct` | 已有完整版块的品牌：点击直接跳，不走占位页 |
| `noDetail` | 主办方自己（520.baby）：不进占位页，点击只提示全称 |
| `status` | 已上线的品牌标「已上线」 |

## 一之二、易混的两个"未"

| | 未央 | 未泱 |
|---|---|---|
| 归属 | 我的名字（AI 助理） | 合作品牌「鲸起未泱」 |
| 维度 | 时间上没有尽头 → 我们无限 | 空间浩瀚（泱泱大国、水势博大） |
| 五行 | 央属土 | 泱带三点水属水，与"鲸"相生 |

品牌 slogan 以品牌方为准：**「鲸起东方 势至未泱」**（是"至"，不是"之"）。
含义：势头一直到宇宙泱泱。域名 **JQweyon.com** 不变。
未来方向：成为支付宝旗下数藏平台「**鲸探**」的合作伙伴（2026-11-05 20:25 / 20:32 沐燊说明，
这个"至/之"我来回改错过一次，一切以品牌方原话为准）。

## 二、跳转分层

- 普通加盟商 → `/eco/:slug` 占位详情页
- 已有完整版块（喜途掘金 → `/lab-static/carousel.html`）→ 设 `direct`，首页直接跳
- 主办方自己（520.baby）→ 设 `noDetail: true`

## 三、封面图处理链

脚本：`workspace/scripts/normalize_eco_covers.py`（纯 PIL，不装额外依赖）

```
原图 → 白底化(四角估底色 + 差值遮罩) → 裁掉四周空白(min-channel 墨迹掩膜)
     → 等比缩放填满 600x360 画布 → 居中
```

**铁律**（都是踩过坑换来的）：

1. **不裁 artwork**：不剪装饰元素、不抹小字、不改配色。剪过会破品牌标识，用户会直接说"没之前好看"。
2. **不按"等高"缩放**：各家比例差很大（约 1.6~4.3），等高等于把比例最高的那个压到只剩一半，整排一起缩水。
3. **当前用 B 方案**：各按自身比例填满画布（`INK_WIDTH = None`）。A 方案（统一墨迹宽度 470px）的图存在 `workspace/media/eco-brands-A-1959/`，要切回改脚本里的 `INK_WIDTH` 重跑即可。
4. **角标放正文行**，不要浮在封面上压 logo。
5. **文案只用品牌方给的**：定位、slogan、域名一律照抄品牌方原话，不自己编；缺就留空。

## 四、上线步骤

```
1. 图 → client/public/eco-brands/<slug>.jpg
2. 改 src/data/ecoBrands.js
3. cd client && npm run build（vite 配置已固定 emptyOutDir:false / minify:false）
4. 校验：线上图 200、DOM 里 box/naturalWidth 尺寸一致、complete=true
5. 视觉验收：playwright 用 locator(...).screenshot() 截**目标 section**（整页截图再裁容易截错区块），自己 view 一遍再发给用户
6. 改外观前先出候选对比图让用户选
```

## 五、当前 6 张卡（2026-11-05 20:06）

佯装秀设 → 增长几何 → 喜途掘金 → 鲸起未泱 → 洋装兽设 → 520.baby

- 喜途掘金：已有完整版块，点击直进 `/lab-static/carousel.html`
- 520.baby：主办方（喜事文化甜蜜经济产业联盟），点击只提示全称
- 鲸起未泱：品牌名 2026-11-05 20:04 由「鲸起未央」正名（末字改泱），logo 一并换新

## 六、Day 3 真实后端（2026-11-05 22:20 上线）

**数据源已从纯前端改为后端表**，`src/data/ecoBrands.js` 降级为「首屏 + 接口失败兜底」。

| 层 | 位置 |
|---|---|
| 表 | `eco_brands`（品牌卡，含 intro/services JSON、direct/no_detail/status/sort_order/is_active）· `eco_leads`（留资） |
| 建表/种子 | `api/sql/2026-11-05-eco-brands.sql` · `api/scripts/seed-eco-brands.js` |
| 接口 | `GET /api/eco-brands` · `GET /api/eco-brands/:slug` · `POST /api/eco-brands/:slug/leads` |
| 前端 | `src/api/index.js` 的 `ecoBrandsApi`；Home 首屏静态 + 接口覆盖；EcoDetail 详情 + 留资弹层 |

**运营改文案改库即可**，不用重新构建前端；改完刷新页面生效（列表无缓存）。

**新增合作方上线流程（Day 3 之后）**：

```
1. 图 → client/public/eco-brands/<slug>.jpg
2. 插库：INSERT INTO eco_brands (...)  （或先加进 ecoBrands.js 再跑一次 seed，已存在 slug 会 skip）
3. 若希望不构建也能上线 → 只做第 2 步；静态文件若也新增图，图要随构建发布
4. 校验：GET /api/eco-brands 里有该 slug；/eco/<slug> 200
```

**留资注意**：`kind` 只接受 `notify` / `consult`；`contact` 3~128 字符；同 IP + 品牌 + kind 60 秒内只落一条（防连点）；查询用 `SELECT * FROM eco_leads ORDER BY id DESC`。
