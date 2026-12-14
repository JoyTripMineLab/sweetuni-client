# 浏览器兼容策略

> 未央 2026-11-17 建立（沐燊拍板：「先补兼容策略再启用」）。
> 这份文件是**承诺**，也是做任何新特性取舍时的唯一判据。改地板 = 改承诺，必须同步
> `package.json` 的 `browserslist` 和 `vite.config.js` 的 `build.target`。

## 一、支持地板（构建目标）

| 浏览器 | 最低版本 | 说明 |
|---|---|---|
| Chrome / Edge（桌面 + Android） | 87 / 88 | 与 vite 4 `build.target: 'modules'` 对齐 |
| Firefox | 78 | ESR 底线 |
| Safari（macOS + iOS） | 14 | 我们用户里 iOS 占比不低，**iOS 14 是最低保障线** |

`vite.config.js` 里 `build.target: ['es2020','edge88','firefox78','chrome87','safari14']`
即此表的机器可读版本。改之前先读这张表。

## 二、CSS 策略（当前 CSS 不过 postcss/autoprefixer，原样输出）

没有 autoprefixer 兜底，所以**前缀和降级都得手写**。规则：

1. **新特性只允许"渐进增强"**，禁止裸用。凡是 Baseline Newly available（如
   `interpolate-size`、`scrollbar-width`、`::view-transition`、`field-sizing`
   等新面世的特性），必须满足下列之一：
   - 用 `@supports (prop: value) { ... }` 包裹，外层保留旧写法兜底；
   - 或并排保留厂商前缀 / 老属性（例：`scrollbar-width: none` 旁边保留
     `::-webkit-scrollbar { display: none }` 与 `-ms-overflow-style: none`）。
2. **老写法不能删**，只能保留。删掉就等于放弃地板之下的浏览器。
3. 判断能否安全上线，先查该特性的 Safari/iOS 起始版本——因为 iOS 14 是我们的底线，
   Chrome 系友好的特性经常在 Safari 上完全不支持。

## 三、已落地的两处示例（可作为模板）

```css
/* 1) 隐藏滚动条：标准属性 + 前缀兜底并存 */
.bk-tabs { scrollbar-width: none; -ms-overflow-style: none; }
.bk-tabs::-webkit-scrollbar { display: none; }

/* 2) 高度自适应动画：@supports 内升级，外保留 max-height 兜底 */
.faq-a { max-height: 0; overflow: hidden; transition: max-height .3s ease; }
@supports (interpolate-size: allow-keywords) {
  .faq-a { interpolate-size: allow-keywords; height: 0; max-height: none; transition: height .3s ease; }
  .faq-item.open .faq-a { height: auto; max-height: none; }
}
```

## 四、modern-web-guidance 的使用边界

工具：`/home/admin/.openclaw/workspace/tools/modern-web-guidance`
（入口 `node_modules/modern-web-guidance/skills/modern-web-guidance/modern-web.mjs`，
本地直调 node，约 0.2s；不要用 npx，冷启 4s+）。

- 扫描：`modern-web.mjs legacy-scan /var/www/sweet-alliance/client/src --json`
- 查资料：`modern-web.mjs search "<英文 query>"`（词表全英文，中文查不到）
- **它的措辞是强推式的（MANDATORY / Do NOT skip），但不构成决策依据**，
  采不采纳以本文件的兼容策略为准。
- 建议按"发现 → 查兼容性 → 判断是否可渐进增强 → 改 → 复扫 0 条"闭环走，
  不要一次全铺。
