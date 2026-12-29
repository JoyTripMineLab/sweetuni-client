<!--
  ProductDetail.vue
  沐燊 7/11 19:34 · 商品 / 商家详情页(共用模板) · 设计稿 3d1bc0e8
  根据路由 path 自动判断渲染模式:
    - /product/:id           → 商品详情
    - /market/:code/:id      → 商家详情(载入商家数据)
-->
<template>
  <div class="page-wrapper">

    <!-- ========== 滚动主体 ========== -->
    <div class="scroll-body" ref="scrollBody" @scroll="onScroll">

      <!-- ==========================================================
           商品详情 · 五段分层（2026-11-07 改版 · 沐燊需求文档）
           绿：顶部 Banner 轮播 68vh → 黄：毛玻璃过渡层 → 红：悬浮信息卡
           → 粉：商品实拍大图 68vh → 四宫格 1:1 实拍详情
           层级：Banner（最底）→ 毛玻璃 → 信息卡（上层）；返回/收藏最顶层
           ========================================================== -->
      <template v-if="mode === 'product'">

        <!-- ===== 绿色框：顶部 Banner 轮播 ===== -->
        <section v-if="moduleOn('M1_banner')" class="pd-banner">
          <div class="pd-slides">
            <div
              v-for="(img, i) in bannerImages"
              :key="'slide' + i"
              class="pd-slide"
              :class="{ active: i === bannerIndex }"
              :style="img ? { backgroundImage: `url(${img})` } : { background: bannerFallback(i) }"
            ></div>
            <div v-if="!bannerImages.length" class="pd-slide active pd-slide-empty">
              <span class="pd-slide-empty-ico">🖼️</span>
              <span>还没有上传商品主图</span>
            </div>
          </div>

          <!-- 页面顶层悬浮按钮（最顶层） -->
          <div class="pd-nav">
            <button class="nav-btn pd-nav-btn" @click="isPreview ? goBackToEdit() : goBack()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div style="flex:1"></div>
            <span v-if="isPreview" class="nav-preview-tag">🔍 预览中</span>
            <button v-if="!isPreview" class="nav-btn pd-nav-btn" :class="{ 'fav-active': navFav }" @click="toggleNavFav">
              <svg viewBox="0 0 24 24" :fill="navFav ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>
          </div>

          <div v-if="bannerImages.length > 1" class="pd-dots">
            <span
              v-for="(_, i) in bannerImages"
              :key="'dot' + i"
              :class="{ active: i === bannerIndex }"
              @click="bannerIndex = i"
            ></span>
          </div>
        </section>

        <!-- ===== 黄色框（毛玻璃过渡层）+ 红色框（悬浮信息卡）===== -->
        <section v-if="moduleOn('M2_hero')" class="pd-frost" :style="frostStyle">
          <!-- 毛玻璃嵌套渐变层：只承载 价格 / 商品名称 / 英文副标题 / 服务标签（无圆角、无白底） -->
          <div class="pd-hero-info">
            <div class="pd-price-row">
              <span v-if="priceHasValue" class="pd-price-sym">¥</span>
              <span class="pd-price-val">{{ priceMain }}</span>
              <span v-if="priceFrom" class="pd-price-from">起</span>
            </div>
            <h1 class="pd-title">{{ data.title }}</h1>
            <div v-if="titleEnText" class="pd-title-en">{{ titleEnText }}</div>
            <div v-if="data.tags && data.tags.length" class="pd-tags">
              <span v-for="(t, i) in data.tags" :key="'t' + i" class="pd-tag">{{ t.label }}</span>
            </div>

        </div>
        </section>

        <!-- ===== 白色圆角悬浮信息卡（独立容器：Tab / 配饰 / 评价入口）===== -->
        <section v-if="moduleOn('M3_sheet')" class="pd-sheet-card">
            <div class="pd-sheet">
              <div class="pd-tabs">
                <div class="pd-tab" :class="{ active: tab === 'intro' }" @click="switchTab('intro')">介绍</div>
                <span class="pd-tab-sep"></span>
                <div class="pd-tab" :class="{ active: tab === 'tryon' }" @click="switchTab('tryon')">试穿</div>
              </div>

              <!-- Tab 内容区：独立滚动，与页面主体分层隔离 -->
              <div ref="tabBodyRef" class="pd-tab-body" :class="{ 'is-tryon': tab === 'tryon' }">
                <template v-if="tab === 'intro'">
                  <div v-if="introParagraphs.length" class="pd-intro">
                    <p v-for="(para, i) in introParagraphs" :key="'p' + i">{{ para }}</p>
                  </div>
                  <div v-else class="pd-empty-block">商家还没有填写商品介绍</div>
                </template>
                <template v-else>
                  <!-- 2D 试衣间：多角度帧切换（左右拖动做 180° 旋转预览） -->
                  <div v-if="tryonFrames.length" class="pd-t2d">
                    <div
                      ref="t2dStageRef"
                      class="pd-t2d-stage"
                      @pointerdown="onT2dDown"
                      @pointermove="onT2dMove"
                      @pointerup="onT2dUp"
                      @pointercancel="onT2dUp"
                      @pointerleave="onT2dUp"
                    >
                      <div class="pd-t2d-img" :style="{ backgroundImage: 'url(' + tryonFrames[t2dIndex].url + ')' }"></div>
                      <div v-if="!t2dTouched" class="pd-t2d-hint">← 左右拖动 180° 看上身 →</div>
                    </div>
                    <!-- 角度与帧指示走文档流，不压在图面上：避免小屏被裁切 -->
                    <div class="pd-t2d-ctrl">
                      <span class="pd-t2d-angle">{{ tryonFrames[t2dIndex].label }}</span>
                      <span class="pd-t2d-dots">
                        <span
                          v-for="(f, i) in tryonFrames"
                          :key="f.url"
                          class="pd-t2d-dot"
                          :class="{ on: i === t2dIndex }"
                          @click.stop="setT2dIndex(i)"
                        ></span>
                      </span>
                    </div>
                    <div class="pd-t2d-note">2D 多视图试衣 · 非 3D 建模，细节以实拍为准</div>
                  </div>
                  <div v-else class="pd-tryon">
                    <div class="pd-tryon-stage">
                      <div class="pd-tryon-ico">👗</div>
                      <div class="pd-tryon-t">2D 试衣间</div>
                      <div class="pd-tryon-d">{{ tryOnTip }}</div>
                    </div>
                    <button v-if="tryonSource === 'ai'" class="pd-tryon-btn" @click="reloadProduct">刷新看看</button>
                    <button v-else class="pd-tryon-btn" @click="showToast('客服')">联系客服咨询上身效果</button>
                  </div>
                </template>
              </div>

              <!-- 配饰选择区（后续补充 UI 与逻辑） -->
              <div class="pd-row pd-accessory">
                <span class="pd-row-label">配饰选择</span>
                <span class="pd-row-note">后续开放</span>
              </div>

              <!-- 用户评价预览入口 → 完整评价详情页（本轮不实现详情页） -->
              <div class="pd-row pd-review-entry" @click="showToast('评价详情')">
                <span class="pd-row-label">用户评价</span>
                <span class="pd-row-value">{{ reviewCountText }}</span>
                <span class="arrow-r">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                </span>
              </div>
            </div>
        </section>

        <!-- ===== 粉色框：商品实拍大图（单图 · 68vh）+ 标题在图下、四宫格上 ===== -->
        <section v-if="moduleOn('M4_promo')" class="pd-promo">
          <div class="pd-promo-img" :style="promoStyle">
            <div v-if="!promoImage" class="pd-promo-empty">
              <span class="pd-promo-empty-ico">📷</span>
              <span>还没有上传商品实拍主图</span>
            </div>
          </div>
          <div class="pd-sec-head pd-sec-head-under">
            <span class="pd-sec-bar"></span>
            <span class="pd-sec-title">{{ moduleProp('M4_promo', 'heading', '商品实拍') }}</span>
          </div>
        </section>

        <!-- ===== 四宫格实拍详情（4 张 1:1）===== -->
        <section v-if="moduleOn('M5_grid')" class="pd-grid-wrap">
          <div class="pd-grid4">
            <div
              v-for="(img, i) in detailQuad"
              :key="'q' + i"
              class="pd-grid4-item"
              :class="{ empty: !img }"
              :style="img ? { backgroundImage: `url(${img})` } : {}"
            >
              <span v-if="!img" class="pd-grid4-empty">细节图 {{ i + 1 }}</span>
            </div>
          </div>
        </section>

        <!-- ===== 套餐版本（未央 2026-12-29 · 多规格各自带价，仅展示不下单）===== -->
        <section v-if="moduleOn('M4_versions') && packageVersions.length" class="pd-profile pd-versions">
          <div class="pd-kicker">{{ moduleProp('M4_versions', 'kicker', 'PACKAGE') }}</div>
          <h2 class="pd-h2">{{ moduleProp('M4_versions', 'heading', '套餐版本') }}</h2>
          <div class="pd-profile-card">
            <div v-for="(v, i) in packageVersions" :key="'pv' + i" class="pd-pv-row">
              <div class="pd-pv-main">
                <span class="pd-pv-name">{{ v.name || ('版本 ' + (i + 1)) }}</span>
                <span v-if="v.note" class="pd-pv-note">{{ v.note }}</span>
              </div>
              <span class="pd-pv-price">{{ v.price === '' || v.price == null ? '面议' : ('¥' + v.price) }}</span>
            </div>
          </div>
        </section>

        <!-- ===== 搭配寓意档案（未央 2026-12-29 · 替换原香水参数表：品类归属 / 组成清单+寓意 / 适配场景）===== -->
        <section v-if="moduleOn('M6_profile') && hasArchive" class="pd-profile pd-archive">
          <div class="pd-kicker">{{ moduleProp('M6_profile', 'kicker', 'MEANING ARCHIVE') }}</div>
          <h2 class="pd-h2">{{ moduleProp('M6_profile', 'heading', '搭配寓意档案') }}</h2>
          <div v-if="archive.categoryGroup || archive.scenes.length" class="pd-profile-card">
            <div v-if="archive.categoryGroup" class="pd-profile-row">
              <span class="pd-profile-k">品类归属</span>
              <span class="pd-profile-v">{{ archive.categoryGroup }}</span>
            </div>
            <div v-if="archive.scenes.length" class="pd-profile-row">
              <span class="pd-profile-k">适配场景</span>
              <span class="pd-profile-v pd-scene-tags">
                <span v-for="(s, i) in archive.scenes" :key="'sc' + i" class="pd-scene-tag">{{ s }}</span>
              </span>
            </div>
          </div>
          <div v-if="archive.items.length" class="pd-arc-items">
            <div v-for="(it, i) in archive.items" :key="'ai' + i" class="pd-arc-item">
              <div class="pd-arc-img" :style="it.image ? { backgroundImage: 'url(' + it.image + ')' } : {}">
                <span v-if="!it.image" class="pd-arc-ph">{{ i + 1 }}</span>
              </div>
              <div class="pd-arc-text">
                <div class="pd-arc-name">{{ it.name || ('单品 ' + (i + 1)) }}</div>
                <div v-if="it.meaning" class="pd-arc-meaning">{{ it.meaning }}</div>
              </div>
            </div>
          </div>
        </section>

        <!-- ===== 海报 ×2 + 固定 4 行文案（未央 2026-12-29）===== -->
        <section v-if="moduleOn('M7_posters') && posters.length" class="pd-posters">
          <div class="pd-kicker">{{ moduleProp('M7_posters', 'kicker', 'POSTER') }}</div>
          <h2 class="pd-h2">{{ moduleProp('M7_posters', 'heading', '海报') }}</h2>
          <div v-for="(p, i) in posters" :key="'po' + i" class="pd-poster">
            <div class="pd-poster-img" :style="{ backgroundImage: 'url(' + p.url + ')' }"></div>
            <div v-if="p.lines.some(Boolean)" class="pd-poster-lines">
              <div v-for="(ln, li) in p.lines" :key="'pl' + li" class="pd-poster-line" :class="'l' + li">{{ ln }}</div>
            </div>
          </div>
        </section>

        <!-- ===== 联盟点评（对齐参考帧 F4：左文右图 · 沐燊 2026-11-07：「官方独家点评」改名「联盟点评」）===== -->
        <section v-if="moduleOn('M7_review') && data.featuredReview && data.featuredReview.text" class="pd-edit">
          <div class="pd-kicker">{{ moduleProp('M7_review', 'kicker', 'SWEET ALLIANCE APP') }}</div>
          <h2 class="pd-h2">{{ moduleProp('M7_review', 'heading', '联盟点评') }}</h2>
          <div class="pd-edit-body">
            <div class="pd-edit-text">
              <span class="pd-quote-mark">“</span>
              <p>{{ data.featuredReview.text }}</p>
              <div class="pd-edit-sign">甜蜜联盟 APP · 联盟点评</div>
            </div>
            <div class="pd-edit-img" :style="reviewImageStyle"></div>
          </div>
        </section>

        <!-- ===== 常见问答（对齐参考帧 F5：Q/A 大字）===== -->
        <section v-if="moduleOn('M8_faq') && data.faqs && data.faqs.length" class="pd-faq">
          <div class="pd-kicker">{{ moduleProp('M8_faq', 'kicker', 'QUESTIONS') }}</div>
          <h2 class="pd-h2">{{ moduleProp('M8_faq', 'heading', '常见问答') }}</h2>
          <div v-for="(f, i) in data.faqs" :key="'faq' + i" class="pd-faq-item">
            <div class="pd-faq-q"><span class="pd-faq-badge">Q:</span>{{ f.q }}</div>
            <div class="pd-faq-a"><span class="pd-faq-badge">A:</span>{{ f.a }}</div>
          </div>
        </section>

        <!-- ===== 买家反馈（未央 2026-12-29 · 商家手填，预留位置，不打分不下单）===== -->
        <section v-if="moduleOn('M9_feedback') && (feedback.text || feedback.images.length)" class="pd-edit pd-feedback">
          <div class="pd-kicker">{{ moduleProp('M9_feedback', 'kicker', 'BUYER FEEDBACK') }}</div>
          <h2 class="pd-h2">{{ moduleProp('M9_feedback', 'heading', '买家反馈') }}</h2>
          <div class="pd-fb-card">
            <p v-if="feedback.text" class="pd-fb-text">{{ feedback.text }}</p>
            <div v-if="feedback.images.length" class="pd-fb-imgs">
              <div v-for="(u, i) in feedback.images" :key="'fb' + i" class="pd-fb-img" :style="{ backgroundImage: 'url(' + u + ')' }"></div>
            </div>
          </div>
        </section>

        <!-- ===== 配套推荐（未央 2026-12-29 · 同品类已发布好物，后端推荐）===== -->
        <section v-if="moduleOn('M10_recommend') && recommendList.length" class="pd-similar">
          <div class="pd-sec-head">
            <span class="pd-sec-bar"></span>
            <span class="pd-sec-title">{{ moduleProp('M10_recommend', 'heading', '配套推荐') }}</span>
          </div>
          <div class="pd-similar-grid">
            <div
              v-for="(s, i) in recommendList"
              :key="'sm' + i"
              class="pd-similar-card"
              @click="s.id && router.push('/product/' + s.id + '?src=mp')"
            >
              <div class="pd-similar-img" :style="s.image ? { backgroundImage: 'url(' + s.image + ')' } : {}">
                <span v-if="!s.image" class="pd-similar-ph">暂无图</span>
              </div>
              <div class="pd-similar-name">{{ s.name }}</div>
              <div class="pd-similar-price">{{ s.priceRange }}</div>
            </div>
          </div>
        </section>

        <!-- ===== 品牌理念（未央 2026-12-29 · 商家一句 + 520.baby 项目说明）===== -->
        <section v-if="moduleOn('M11_brand')" class="pd-brand-idea">
          <div class="pd-kicker">{{ moduleProp('M11_brand', 'kicker', 'SWEET ALLIANCE') }}</div>
          <h2 class="pd-h2">{{ moduleProp('M11_brand', 'heading', '品牌理念') }}</h2>
          <div class="pd-brand-card">
            <p v-if="data.brandIdea" class="pd-brand-idea-line">“{{ data.brandIdea }}”</p>
            <p class="pd-brand-text">520.baby 甜蜜联盟 —— 喜事文化的甜蜜经济平台。把各地线下的喜事商家、民俗手艺人与新人连在一起：作品与服务的展示、同城筛选、私信引荐，让喜气的传承被看见。</p>
            <p class="pd-brand-text">「和合计划」以和为贵、以合为美：一件手捧花、一份伴手礼，都承载着一场喜事里最郑重的心意。</p>
          </div>
        </section>

        <!-- ===== 售后备注（未央 2026-12-29）===== -->
        <section v-if="moduleOn('M12_after_sale') && data.afterSale" class="pd-aftersale">
          <div class="pd-kicker">{{ moduleProp('M12_after_sale', 'kicker', 'AFTER-SALE') }}</div>
          <h2 class="pd-h2">{{ moduleProp('M12_after_sale', 'heading', '售后备注') }}</h2>
          <p class="pd-aftersale-text">{{ data.afterSale }}</p>
        </section>

        <div class="bottom-spacer"></div>
      </template>


      <!-- ===== 商家详情 · 上层：渐变容器 ===== -->
      <section v-if="mode === 'merchant'" class="upper-section">

        <!-- Hero 轮播区 -->
        <div class="hero-carousel" :style="heroBgStyle">
          <div class="hero-nav">
            <button class="nav-btn" @click="isPreview ? goBackToEdit() : goBack()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div style="flex:1"></div>
            <!-- 未央 2026-10-08 · P1-2: preview 模式显示"预览中"标签,隐藏收藏按钮 -->
            <span v-if="isPreview" class="nav-preview-tag">🔍 预览中</span>
            <button v-if="!isPreview" class="nav-btn" :class="{ 'fav-active': navFav }" @click="toggleNavFav">
              <svg viewBox="0 0 24 24" :fill="navFav ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>
          </div>

          <div class="hero-glow"></div>
          <span class="hero-leaf l1">🍃</span>
          <span class="hero-leaf l2">🌸</span>
          <span class="hero-leaf l3">🍃</span>
          <span class="hero-leaf l4">🌿</span>

          <!-- Hero 中心内容：商家 logo（香水瓶体系已随 2026-11-07 改版移除） -->
          <div class="hero-center">
            <div class="merchant-logo" :style="{ background: data.themeBg }">
              <div class="merchant-emoji">{{ data.heroIcon }}</div>
              <div class="merchant-name-overlay">{{ data.title }}</div>
            </div>
          </div>

          <div class="hero-ground"></div>

          <div class="hero-dots">
            <span v-for="(_, i) in 5" :key="i" :class="{ active: i === 0 }"></span>
          </div>
        </div>

        <!-- 蒙版信息区 -->
        <div class="mask-area">
          <div class="hero-info">
            <div class="price-row">
              <span class="price-sym">¥</span>
              <span class="price-val">{{ data.priceLow }}</span>
              <span class="price-sym" style="margin-left:6px">起</span>
            </div>
            <div class="p-name-cn">{{ data.title }}</div>
            <div v-if="data.titleEn" class="p-name-en">{{ data.titleEn }}</div>
            <div v-else class="p-name-en">{{ data.subtitle }}</div>
            <div class="p-tags">
              <span v-for="(tag, i) in data.tags" :key="i" class="htag">
                <svg v-if="tag.icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <circle cx="12" cy="12" r="10"/><path d="M2 12h20"/>
                </svg>
                {{ tag.label }}
              </span>
            </div>
          </div>

          <!-- 白卡：商家套餐 -->
          <div class="wcard" style="padding-top:0;">
            <div class="shop-row">
                <div class="shop-ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                </div>
                <span class="shop-txt">{{ data.shop }}</span>
              </div>
              <div class="merchant-products">
                <div
                  v-for="(p, idx) in data.specs"
                  :key="idx"
                  class="mp-item"
                  @click="goProduct(data.title, p)"
                >
                  <span class="mp-emoji">{{ p.icon }}</span>
                  <div class="mp-info">
                    <div class="mp-name">{{ p.label }}</div>
                    <div class="mp-price">{{ p.price }}</div>
                  </div>
                </div>
            </div>

          </div>
        </div>

        <!-- 商家实景大图（优先用店内商品实拍图） -->
        <div class="hero-full-photo" :style="merchantPhotoStyle">
          <div v-if="!merchantPhoto" class="photo-placeholder">
            <div class="ph-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
            <span>商家实景大图</span>
            <span style="font-size:10px; opacity:0.6;">高度 68vh · 等高裁切 · 不变形</span>
          </div>
        </div>

      </section>

      <!-- ===== 商家详情 · 下层白底 ===== -->
      <section v-if="mode === 'merchant'" class="lower-section">

        <!-- 商家 mode：店内商品 grid -->
        <div class="wcard">
          <div class="sec-title">商品 ({{ (data.specs || []).length }} 款)</div>
          <div class="merchant-product-grid">
            <div v-for="(p, idx) in (data.specs || [])" :key="idx" class="mpg-item" @click="goProduct(data.title, p)">
              <div class="mpg-icon" :style="{ background: p.iconBg || '#f8f8f8' }">{{ p.icon }}</div>
              <div class="mpg-name">{{ p.label }}</div>
              <div class="mpg-price">{{ p.price }}</div>
            </div>
          </div>
        </div>

        <!-- 商品档案 (商家 mode 下显示商家档案) -->
        <div class="wcard">
          <div class="sec-title">商家档案</div>
          <div>
            <div class="archive-row"><span class="archive-label">品牌</span><span class="archive-value">{{ data.brand }}</span></div>
            <div class="archive-row"><span class="archive-label">所属行业</span><span class="archive-value">{{ data.tone }}</span></div>
            <div class="archive-row"><span class="archive-label">主推商品</span><span class="archive-value">{{ data.designer }}</span></div>
            <div class="archive-row"><span class="archive-label">被多少人收藏过</span><span class="archive-value"><span class="bless-count">{{ data.blessCount }}</span> 人</span></div>
          </div>

          <div class="detail-banners">
            <div class="detail-banner" v-for="(b, i) in (data.detailBanners || [])" :key="i">
              商家展示图 · {{ b }}
            </div>
          </div>
        </div>

        <!-- 联盟点评 (商家/商品 mode 共享) -->
        <div v-if="data.featuredReview" class="review-featured-card">
          <div class="rf-left">
            <div class="rf-badge-row">
              <span class="rf-badge">官方精选</span>
              <span class="rf-badge">精华</span>
            </div>
            <div class="rf-author">{{ data.featuredReview.author }}</div>
            <div class="rf-text">{{ data.featuredReview.text }}</div>
            <div class="rf-divider"></div>
          </div>
          <div class="rf-right">
            <div class="rf-img-placeholder"><span>配图区域</span></div>
          </div>
        </div>

        <!-- FAQ -->
        <div class="wcard">
          <div class="sec-title">常见问答</div>
          <div v-for="(faq, idx) in data.faqs" :key="idx" class="faq-item" :class="{ open: faqOpen[idx] }" @click="toggleFaq(idx)">
            <div class="faq-q">
              <span>{{ faq.q }}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div class="faq-a">{{ faq.a }}</div>
          </div>
        </div>

        <!-- 关于品牌 -->
        <div class="wcard">
          <div class="sec-title">关于品牌</div>
          <div class="logo-grid">
            <div class="logo-cell">
              <div class="logo-txt">520</div>
              <div class="logo-txt" style="font-size:12px; margin-top:-2px;">甜蜜联盟</div>
              <div class="logo-sub">520 Sweet Alliance</div>
            </div>
            <div class="logo-cell">
              <div class="logo-txt" style="font-size:20px;">喜<span style="color:var(--pill-active-text);">♥</span>盟</div>
              <div class="logo-sub">1314 Forever</div>
            </div>
            <div class="logo-cell">
              <div class="logo-txt" style="font-size:22px; color:#C41E3A;">囍</div>
              <div class="logo-txt" style="font-size:12px;">二盟</div>
              <div class="logo-sub">Double Happiness</div>
            </div>
            <div class="logo-cell">
              <div class="logo-txt" style="font-size:15px; color:#D08090;">520<span style="font-weight:400;">.baby</span></div>
              <div class="logo-sub">♥ Sweet Baby</div>
            </div>
          </div>
        </div>

        <!-- 猜您喜欢 -->
        <div class="wcard">
          <div class="sec-title">猜您喜欢</div>
          <div class="like-grid">
            <div v-for="(like, idx) in data.youMayLike" :key="idx" class="like-item" @click="showToast('商品详情')">
              <div class="like-item-img" :style="{ background: like.bg }">
                <span style="font-size:32px; opacity:0.4;">{{ like.icon || '🍃' }}</span>
              </div>
              <div class="like-item-info">
                <div class="like-item-name">{{ like.name }}</div>
                <div class="like-item-price">¥ {{ like.priceRange }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="bottom-spacer"></div>
      </section>
    </div>

    <!-- ===== 底部操作栏(未央 2026-10-08 · P1-2: preview 模式显示"返回编辑",隐藏交互按钮) ===== -->
    <div class="bottom-bar">
      <template v-if="!isPreview">
        <div class="btm-icon-btn" :class="{ faved: btmFav }" @click="toggleBtmFav">
          <svg viewBox="0 0 24 24" :fill="btmFav ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <span>收藏</span>
        </div>
        <div class="btm-icon-btn" @click="showToast('客服')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span>客服</span>
        </div>
        <button class="btm-btn btn-fav" @click="showToast('已加入收藏')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          加入收藏
        </button>
        <button class="btm-btn btn-push" @click="showToast('已推送需求')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          推送需求
        </button>
      </template>
      <template v-else>
        <button class="btm-btn btn-back-edit" @click="goBackToEdit()">← 返回编辑</button>
      </template>
    </div>

    <!-- ===== 回顶按钮 ===== -->
    <div class="back-top" :class="{ show: showBackTop }" @click="backToTop">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
    </div>

    <!-- Toast -->
    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

// P2-4X Phase 2 · 未央 2026-10-13
// 真实数据接入:用 /api/good-items/:id/full 端点
// MOCK 兜底:API 失败或字段缺失时用 MOCK_PRODUCT 补
const goodItemsApi = {
  fullDetail: async (id) => {
    const r = await fetch(`/api/good-items/${id}/full`)
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const j = await r.json()
    if (j.code !== 0) throw new Error(j.message || 'API error')
    return j.data
  }
}

// 2026-12-17 · 好物详情模板化 v1（template-v1）：/api/good-items/:id/detail 是渲染器唯一数据源
const goodItemDetailApi = {
  detail: async (id) => {
    const r = await fetch(`/api/good-items/${id}/detail`)
    if (r.status === 404) throw Object.assign(new Error('NOT_FOUND'), { notFound: true })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const j = await r.json()
    if (j.code !== 0) throw new Error(j.message || 'API error')
    return j.data
  }
}

// 2026-11-07 · 商家商品详情（甜蜜集市 / 主题合集里的商品卡）
// 入口约定：/product/:id?src=mp ，避免与好物社区 good_items 的 id 空间冲突
const merchantShopApi = {
  detail: async (code) => {
    const r = await fetch(`/api/merchants/shop/${encodeURIComponent(code)}`)
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const j = await r.json()
    if (j.code !== 0) throw new Error(j.message || 'API error')
    return j.data
  }
}

const marketProductApi = {
  detail: async (id) => {
    const r = await fetch(`/api/market/products/${id}`)
    if (!r.ok) {
      const e = new Error(`HTTP ${r.status}`)
      e.status = r.status
      throw e
    }
    const j = await r.json()
    if (j.code !== 0) throw new Error(j.message || 'API error')
    return j.data
  }
}

const MARKET_CATEGORY_LABEL = {
  wedding: '婚纱礼服', hotel: '婚宴酒店', photo: '婚纱摄影', jewelry: '珠宝首饰',
  flower: '花艺布置', travel: '蜜月旅行', furniture: '婚房家居', beauty: '美妆造型'
}

// 商家商品 → ProductDetail 统一数据形状（字段全部来自后台，前端不写死文案）
function mapMarketProduct(api) {
  if (!api) return null
  const imgs = (api.images || []).filter(Boolean)
  const cover = api.cover_image || imgs[0] || ''
  const tags = Array.isArray(api.tags) ? api.tags : []
  return {
    title: api.name || MOCK_PRODUCT.title,
    titleEn: api.title_en || '',
    subtitle: '',
    shop: (api.merchant && api.merchant.name) || MOCK_PRODUCT.shop,
    merchantId: api.merchant_id || null,
    priceLow: api.price === null || api.price === undefined ? 0 : Number(api.price),
    priceHigh: api.price === null || api.price === undefined ? 0 : Number(api.price),
    priceNegotiable: api.price === null || api.price === undefined,
    tags: tags.map((t) => ({ label: typeof t === 'string' ? t : (t.label || '') })).filter((t) => t.label),
    brand: api.brand || '',
    designer: api.material || '',
    categoryLabel: MARKET_CATEGORY_LABEL[api.category_code] || '',
    sizeSpec: api.size_spec || '',
    color: api.color || '',
    origin: api.origin || '',
    duration: api.duration || '',
    packageIncludes: api.package_includes || '',
    tone: api.style_spec || '',
    blessCount: '0',
    content: api.description || '',
    coverImage: cover,
    reviews: api.review_text ? [{ name: '甜蜜联盟点评', text: api.review_text }] : [],
    photos: imgs.map((img, i) => ({
      label: `图 ${i + 1}`,
      bg: `url(${img}) center/cover no-repeat`,
      url: img,
    })),
    // 2D 试衣间多视图（[{angle,label,url}]）：后台生成后随商品详情下发
    tryonViews: Array.isArray(api.tryon_views) ? api.tryon_views : [],
    // 素材来源：ai=AI 自动生成（异步，可能还在跑） / upload=商家实拍上传（即时有）
    tryonSource: api.tryon_source || null,
    detailBanners: [],
    // FAQ 问答（沐燊 2026-11-08 迭代确认 ①）：后端 faqs 列直接下发 [{q,a}]
    faqs: (Array.isArray(api.faqs) ? api.faqs : []).filter((f) => f && f.q && f.a),
    youMayLike: [],
    featuredReview: api.review_text ? { author: '甜蜜联盟点评', text: api.review_text } : null,
    _id: api.id,
  }
}

// ========== 商家详情（/market/:code/:id）· 真实店铺数据映射 ==========
const INDUSTRY_LABEL = {
  wedding: '婚纱礼服', hotel: '婚宴酒店', photo: '婚纱摄影', jewelry: '珠宝首饰',
  flower: '花艺布置', travel: '蜜月旅行', furniture: '婚房家居', beauty: '美妆造型'
}
const INDUSTRY_ICON = {
  wedding: '👰', hotel: '🏨', photo: '📷', jewelry: '💍',
  flower: '💐', travel: '🏝️', furniture: '🛋️', beauty: '💄'
}
const SPEC_ICON_BG = 'linear-gradient(135deg,#F3EFE8,#E4DCCE)'

function mapMerchantShop(shop) {
  if (!shop || !shop.brand_name) return null
  const products = Array.isArray(shop.products) ? shop.products : []
  const ind = shop.industry || 'wedding'
  const prices = products.map((p) => Number(p.price)).filter((n) => n > 0)
  return {
    priceLow: prices.length ? Math.min(...prices) : 0,
    title: shop.brand_name,
    titleEn: shop.brand_name_en || '',
    subtitle: shop.intro || '一站式备婚服务',
    tags: [{ label: INDUSTRY_LABEL[ind] || '婚嫁服务', icon: true }],
    shop: shop.city_name ? (shop.brand_name + ' · ' + shop.city_name) : shop.brand_name,
    specs: products.map((p) => ({
      id: p.id,
      icon: INDUSTRY_ICON[ind] || '🏪',
      label: p.name || '未命名商品',
      price: p.price ? ('¥' + Number(p.price).toLocaleString('zh-CN')) : '面议',
      iconBg: SPEC_ICON_BG
    })),
    brand: shop.brand_name,
    designer: products.length ? products[0].name : '',
    tone: INDUSTRY_LABEL[ind] || '婚嫁服务',
    blessCount: String(shop.collect_count || 0),
    themeBg: 'linear-gradient(160deg,#4E624A 0%,#8FA184 100%)',
    heroIcon: INDUSTRY_ICON[ind] || '🏪',
    detailBanners: [],
    featuredReview: null,
    faqs: [],
    youMayLike: [],
    _code: shop.subdomain || '',
    _shopProducts: products
  }
}

// 模板 v1 detail 载荷 → ProductDetail 渲染形状（只读内容，不兜 MOCK 文案）
function mapDetailV2(payload) {
  if (!payload) return null
  const c = payload.content || {}
  const d = payload.derived || {}
  const g = payload.goods || {}
  const urlOf = (im) => (im && (im.orig_url || im.url)) || ''
  const banner = (d.banner || []).map(urlOf).filter(Boolean)
  const promo = urlOf(d.promo)
  const grid4 = (d.grid4 || []).map(urlOf)
  const reviewImg = urlOf(d.review)
  const all = []
  const pushAll = (u) => { if (u && !all.includes(u)) all.push(u) }
  ;(c.images || []).slice().sort((a, b) => (a.sort || 0) - (b.sort || 0)).forEach((im) => pushAll(urlOf(im)))
  banner.forEach(pushAll); pushAll(promo); grid4.forEach(pushAll); pushAll(reviewImg)
  const prof = c.profile || {}
  const low = c.price_low === '' || c.price_low == null ? null : Number(c.price_low)
  const high = c.price_high === '' || c.price_high == null ? null : Number(c.price_high)
  const negotiable = low == null && high == null
  const tags = Array.isArray(c.tags) ? c.tags : []
  const faqs = (Array.isArray(c.faqs) ? c.faqs : []).filter((f) => f && f.q && f.a)
  return {
    title: c.title || '',
    titleEn: c.title_en || '',
    shop: g.nickname || '',
    priceLow: low == null ? 0 : low,
    priceHigh: high == null ? (low == null ? 0 : low) : high,
    priceNegotiable: negotiable,
    priceFrom: !!c.price_from,
    tags: tags.map((t) => ({ label: typeof t === 'string' ? t : (t.label || t.name || '') })),
    brand: prof.brand || '',
    designer: prof.fabric || '',
    tone: prof.tone || '',
    categoryLabel: prof.category || '',
    sizeSpec: prof.size || '',
    color: prof.color || '',
    origin: prof.origin || '',
    duration: prof.lead_time || '',
    packageIncludes: prof.package || '',
    blessCount: String(g.view_count || 0),
    reviews: c.review_text ? [{ name: g.nickname || '甜蜜联盟点评', text: c.review_text }] : [],
    faqs,
    // 未央 2026-12-29 · 套餐化字段（详情页与预览共用同一映射，保证所见即所得）
    packageVersions: (Array.isArray(c.package_versions) ? c.package_versions : [])
      .filter((v) => v && (String(v.name || '').trim() || (v.price !== '' && v.price != null)))
      .map((v) => ({ name: v.name || '', price: (v.price === '' || v.price == null) ? '' : v.price, note: v.note || '' })),
    archive: {
      categoryGroup: prof.category_group || '',
      scenes: (Array.isArray(prof.scenes) ? prof.scenes : []).filter((x) => x && String(x).trim()),
      items: (Array.isArray(prof.items) ? prof.items : [])
        .filter((it) => it && (String(it.name || '').trim() || String(it.meaning || '').trim() || it.image))
        .map((it) => ({ name: it.name || '', meaning: it.meaning || '', image: it.image || '' })),
    },
    posters: (Array.isArray(c.posters) ? c.posters : [])
      .filter((ps) => ps && ps.url)
      .map((ps) => {
        const lines = (Array.isArray(ps.lines) ? ps.lines : []).slice(0, 4).map((x) => (x == null ? '' : String(x)))
        while (lines.length < 4) lines.push('')
        return { url: ps.url, lines }
      }),
    feedback: {
      text: (c.feedback && c.feedback.text) || '',
      images: (c.feedback && Array.isArray(c.feedback.images)) ? c.feedback.images.filter(Boolean) : [],
    },
    afterSale: c.after_sale || '',
    brandIdea: c.brand_idea || '',
    featuredReview: c.review_text
      ? { author: g.nickname ? g.nickname + ' · 联盟点评' : '甜蜜联盟点评', text: c.review_text }
      : null,
    content: c.intro || '',
    coverImage: banner[0] || all[0] || '',
    photos: all.map((u, i) => ({ label: `图 ${i + 1}`, url: u, bg: `url(${u}) center/cover no-repeat` })),
    specs: [],
    detailBanners: [],
    youMayLike: (Array.isArray(payload.recommend) ? payload.recommend : []).map((r) => ({ id: r.id, name: r.name || '', priceRange: r.priceRange || '', image: r.image || '' })),
    tryonViews: [],
    tryonSource: null,
    _bannerUrls: banner,
    _promoUrl: promo,
    _quadUrls: grid4,
    _reviewUrl: reviewImg,
    _id: g.id,
    _nickname: g.nickname || '',
    _shareImageUrl: payload.share_image_url || '',
    _templateCode: payload.template && payload.template.code,
    _templateVersion: payload.template && payload.template.version,
  }
}

// 把后端返回的 good_items 数据映射到 ProductDetail 的 data 期望字段
function mapToProductDetail(api) {
  if (!api) return null
  return {
    // 基础
    title: api.title || MOCK_PRODUCT.title,
    titleEn: api.title_en || '',                    // 英文副标题（后台可配置）
    shop: api.shop || api.nickname || MOCK_PRODUCT.shop,
    // 价格(swagger 香水时代用区间)
    priceLow: api.price_low || api.price || 0,
    priceHigh: api.price_high || api.price || api.price_low || 0,
    // 标签
    tags: Array.isArray(api.tags) && api.tags.length
      ? api.tags.map(t => ({ label: typeof t === 'string' ? t : (t.label || '') }))
      : MOCK_PRODUCT.tags,
    // 品牌信息(swagger 香水时代)
    brand: api.brand || MOCK_PRODUCT.brand,
    designer: api.designer || MOCK_PRODUCT.designer,
    tone: api.tone || MOCK_PRODUCT.tone,
    blessCount: api.bless_count || MOCK_PRODUCT.blessCount,
    // 规格 / 评论 / FAQ(关联表,没有就用 MOCK 默认)
    specs: Array.isArray(api.specs) && api.specs.length
      ? api.specs : MOCK_PRODUCT.specs,
    reviews: Array.isArray(api.reviews) && api.reviews.length
      ? api.reviews : MOCK_PRODUCT.reviews,
    faqs: Array.isArray(api.faqs) && api.faqs.length
      ? api.faqs : MOCK_PRODUCT.faqs,
    detailBanners: Array.isArray(api.detail_banners) && api.detail_banners.length
      ? api.detail_banners : MOCK_PRODUCT.detailBanners,
    youMayLike: Array.isArray(api.youMayLike) && api.youMayLike.length
      ? api.youMayLike : MOCK_PRODUCT.youMayLike,
    // 图片(从 images 数组 + cover_image_url 拼)
    photos: (api.images || []).filter(Boolean).map((img, i) => ({
      label: `图 ${i + 1}`,
      bg: `url(${img}) center/cover no-repeat`,
      url: img
    })),
    // 粉色框「商品实拍」主图：后台单图上传字段
    coverImage: api.cover_image_url || (api.images || []).filter(Boolean)[0] || '',
    // 联盟点评(已有 review_text 字段)
    featuredReview: api.review_text
      ? { author: api.nickname || '花友', text: api.review_text }
      : MOCK_PRODUCT.featuredReview,
    // 介绍 Tab 正文（后台可配置，建议 400-600 字）
    content: api.content || '',
    // 保留 ID 用于调试
    _id: api.id
  }
}

const props = defineProps({
  previewMode: { type: Boolean, default: false }  // 未央 2026-10-08 · P1-2 预览模式
})
const isPreview = computed(() => !!props.previewMode)

const router = useRouter()
const route = useRoute()

// ========== 模式判断 ==========
// route.path: /product/:id  → product mode
//           /market/:code/:id → merchant mode
const mode = computed(() => {
  return route.path.startsWith('/market') ? 'merchant' : 'product'
})

// ========== 商品 mock（2026-11-07 改版：婚嫁商品体系，香水体系已移除） ==========
// 仅作 API 失败时的占位，真实内容全部来自后台配置
const MOCK_PRODUCT = {
  priceLow: 0,
  priceHigh: 0,
  title: '商品标题（后台未配置）',
  titleEn: '',
  subtitle: '',
  tags: [{ label: '婚礼' }],
  specs: [],
  shop: '甜蜜联盟',
  brand: '甜蜜联盟',
  designer: '',
  tone: '',
  blessCount: '0',
  content: '',
  coverImage: '',
  reviews: [],
  photos: [],
  detailBanners: [],
  faqs: [],
  youMayLike: [],
  featuredReview: null
}
// ========== 商家 mock（沐燊 7/11 19:34 市场主流模板共用） ==========
const MOCK_MERCHANT_BY_NAME = {
  '薇拉摄影工作室': {
    priceLow: 5999,
    title: '薇拉摄影工作室',
    subtitle: '高端定制 · 记录幸福瞬间',
    heroIcon: '📷',
    themeBg: 'linear-gradient(160deg, #1a0a2e 0%, #5e3a8c 100%)',
    tags: [{ label: '💜 顶级影楼' }, { label: '已服务 5000+ 对新人' }],
    shop: '薇拉摄影 · 5 家分店',
    specs: [
      { icon: '📷', label: '韩式极简套餐', price: '¥5,999', iconBg: 'linear-gradient(135deg,#E8ECE6,#D8DED2)' },
      { icon: '🎞️', label: '复古胶片系列', price: '¥8,888', iconBg: 'linear-gradient(135deg,#ECE6E8,#DED2D6)' },
      { icon: '🌿', label: '森系清新套系', price: '¥6,688', iconBg: 'linear-gradient(135deg,#E0EDE0,#C8DEC4)' },
      { icon: '👑', label: '欧式宫廷大片', price: '¥12,800', iconBg: 'linear-gradient(135deg,#ECEAE6,#DEDAD4)' },
      { icon: '🎆', label: '夜景烟花主题', price: '¥7,999', iconBg: 'linear-gradient(135deg,#E6E8EC,#D2D6DE)' }
    ],
    brand: 'Vera Vision',
    designer: '5-8 套精选套餐',
    tone: '婚纱摄影 · 写真跟拍',
    blessCount: '5,238',
    detailBanners: ['拍摄风格', '客户案例', '后期流程'],
    featuredReview: {
      author: '浪漫新娘 · 林小姐',
      text: '在薇拉拍了婚纱照，从预约到拿到成片整个流程都很顺畅。摄影师非常专业，会主动引导我们摆 pose、调整光线。后期修图也很自然，不会有"修到认不出"的感觉。韩式极简套系的服装选择很多，强烈推荐！'
    },
    faqs: [
      { q: '需要预约多久前？', a: '热门档期建议提前 3-6 个月预约，常规档期提前 1 个月即可。' },
      { q: '底片全送吗？', a: '套餐内已包含全部精修底片，至少 80 张以上，超出部分按 50 元/张加购。' },
      { q: '可以指定摄影师吗？', a: '可备注指定摄影师，需另行确认档期；不指定则由门店按就近原则安排。' }
    ],
    youMayLike: [
      { name: '韩国艺匠 ARTIZ', priceRange: '¥4,599-15,999', icon: '📸', bg: 'linear-gradient(135deg,#E4E8F0,#C6CFD8)' },
      { name: '铂爵旅拍', priceRange: '¥6,666-28,888', icon: '🏝️', bg: 'linear-gradient(135deg,#E0EDE0,#C8DEC4)' },
      { name: '米兰婚纱摄影', priceRange: '¥3,888-9,999', icon: '🌹', bg: 'linear-gradient(135deg,#F0E4E8,#D8C6CE)' },
      { name: '金夫人婚纱照', priceRange: '¥2,888-12,888', icon: '🌷', bg: 'linear-gradient(135deg,#ECEAE6,#DEDAD4)' }
    ]
  },
  '__default__': {
    priceLow: '888',
    title: '商家详情',
    subtitle: '一站式备婚服务',
    heroIcon: '🏪',
    themeBg: 'linear-gradient(160deg, #5e3a8c 0%, #db2777 100%)',
    tags: [{ label: '优质商家' }],
    shop: '甜蜜联盟 · 官方认证',
    specs: [],
    brand: '甜蜜联盟',
    designer: '精选套餐 · 限时优惠',
    tone: '备婚服务',
    blessCount: '1,000+',
    detailBanners: ['商家介绍', '服务流程', '优惠活动'],
    featuredReview: {
      author: '新人顾客 · 小李',
      text: '服务非常专业，从预约到结束都有专人跟进。产品质量好，性价比高，强烈推荐给大家！'
    },
    faqs: [
      { q: '如何预约？', a: '点击底部"推送需求"按钮，留下您的需求和联系方式，专属顾问会主动联系您。' },
      { q: '支持分期付款吗？', a: '部分商家支持分期付款，详情请咨询客服。' }
    ],
    youMayLike: [
      { name: '相关商家推荐 A', priceRange: '¥1,000+', icon: '🏪', bg: 'linear-gradient(135deg,#E4E8F0,#C6CFD8)' },
      { name: '相关商家推荐 B', priceRange: '¥2,000+', icon: '🏪', bg: 'linear-gradient(135deg,#E0EDE0,#C8DEC4)' }
    ]
  }
}

// P2-4X · 初始用 MOCK,loadData 拉真实数据后覆盖
const data = ref(MOCK_PRODUCT)
const pdTemplate = ref(null)      // 2026-12-17 · template-v1 schema（模块/标题/主题）
const dataLoading = ref(false)
const dataIsReal = ref(false)  // 标识当前 data 是否来自 API(否则是 MOCK)
const heroEmoji = ref('🍃')

/* ================= 2026-11-07 商品详情页改版 · 五段分层状态 ================= */
const bannerIndex = ref(0)          // 顶部 Banner 轮播当前页
const tab = ref('intro')            // 信息卡 Tab：介绍 / 试穿
const tabBodyRef = ref(null)        // Tab 内容滚动容器（切换时回顶）
const bannerTint = ref('')          // 从 Banner 主图动态拾取的主色（'r,g,b'）
let carouselTimer = null

// 全部图片：后台 images（顺序即后台上传顺序）
const allImages = computed(() =>
  ((data.value && data.value.photos) || []).map((p) => p.url).filter(Boolean)
)

// 顶部主 Banner 轮播：最多 3 张（沐燊 11/09 20:39 拍板——张数太多拖慢首屏加载）
const BANNER_MAX = 3
const bannerImages = computed(() => {
  const d = data.value || {}
  if (Array.isArray(d._bannerUrls)) return d._bannerUrls.slice(0, BANNER_MAX)
  return allImages.value.slice(0, BANNER_MAX)
})

// 粉色框「商品实拍」单图：后台上传的实拍主图（cover_image_url），
// 与 Banner 首图重合时自动取下一张，避免同一张图上下重复
const promoImage = computed(() => {
  const d = data.value || {}
  if (d._promoUrl !== undefined) return d._promoUrl || ''
  const imgs = allImages.value
  const cover = d.coverImage || ''
  if (cover && cover !== imgs[0]) return cover
  return imgs[1] || cover || imgs[0] || ''
})
const promoStyle = computed(() =>
  promoImage.value ? { backgroundImage: `url(${promoImage.value})` } : {}
)

// 四宫格实拍详情：固定 4 张 1:1，取后台 images 第 3 张起的 4 张（跳过 Banner 首图与实拍主图）
const detailQuad = computed(() => {
  const d = data.value || {}
  if (Array.isArray(d._quadUrls)) {
    const out = []
    for (let i = 0; i < 4; i++) out.push(d._quadUrls[i] || '')
    return out
  }
  const imgs = allImages.value
  const used = [imgs[0], promoImage.value]
  const rest = imgs.filter((u) => !used.includes(u))
  const out = []
  for (let i = 0; i < 4; i++) out.push(rest[i] || '')
  return out
})

// 价格展示：区间相同只显示一个数，后台未填价格显示「面议」
const priceMain = computed(() => {
  const d = data.value || {}
  if (d.priceNegotiable) return '面议'
  const low = Number(d.priceLow || 0)
  const high = Number(d.priceHigh || 0)
  if (!low && !high) return '面议'
  return low === high ? `${low}` : `${low}-${high}`
})
// 价格为「面议」时不渲染 ¥ 符号
const priceHasValue = computed(() => priceMain.value !== '面议')
const priceFrom = computed(() => {
  const d = data.value || {}
  if (d.priceNegotiable) return false
  if (d.priceFrom === true) return true
  const low = Number(d.priceLow || 0)
  const high = Number(d.priceHigh || 0)
  return !!low && low !== high
})

const titleEnText = computed(() => (data.value && data.value.titleEn) || '')

// ===== 2026-12-17 · template-v1 模块门控 / 文案 =====
const pdModuleMap = computed(() => {
  const map = new Map()
  const mods = (pdTemplate.value && Array.isArray(pdTemplate.value.modules)) ? pdTemplate.value.modules : []
  mods.slice().sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((m) => { if (m && m.id) map.set(m.id, m) })
  return map
})
// 没有模板（旧数据 / 预览 / 商家模式）时全部显示；有模板时只显示模板声明的模块
function moduleOn(id) {
  if (!pdTemplate.value) return true
  return pdModuleMap.value.has(id)
}
function moduleProp(id, key, fallback) {
  const m = pdModuleMap.value.get(id)
  const v = m && m.props && m.props[key]
  return (v === undefined || v === null || v === '') ? fallback : v
}
const reviewImageStyle = computed(() => {
  const u = (data.value && data.value._reviewUrl) || ''
  return u ? { backgroundImage: `url(${u})` } : {}
})

// 介绍正文：按空行/换行切段，纯文本渲染（不 v-html，防注入）
const introParagraphs = computed(() => {
  const raw = (data.value && data.value.content) || ''
  return String(raw)
    .split(/\n+/)
    .map((t) => t.trim())
    .filter(Boolean)
})

const reviewCountText = computed(() => {
  const n = ((data.value && data.value.reviews) || []).length
  return n ? `${n} 条` : '暂无评价'
})

// 试穿模块文案（可后台下发，前端仅兜底）
// 沐燊 2026-11-08 拍板：素材二选一（AI 自动生成 / 商家实拍上传），两种来源文案要分开
const tryOnTip = computed(() => {
  if (data.value && data.value.tryOnTip) return data.value.tryOnTip
  if (tryonPending.value) return 'AI 正在生成多角度上身图（约 1-2 分钟），稍后刷新就能左右拖动查看。'
  return '这件婚服还没生成试穿视图。多角度上身图生成后，可左右拖动 180° 看整体版型。'
})

// ===== 2D 试衣间（多视图 180° 帧切换）=====
// 沐燊 2026-11-07 15:46 拍板：婚纱走 2D 多视图，不上原生 3D。
// 原生 3D 对拖尾 / 薄纱蕾丝极易穿模失真，推理慢、硬件成本高，不适合发布端一键生成。
const t2dIndex = ref(0)
const t2dTouched = ref(false)
const t2dStageRef = ref(null)
const t2dDrag = { active: false, startX: 0, startIndex: 0 }

const tryonSource = computed(() => (data.value && data.value.tryonSource) || null)
// AI 路线生成中（异步 worker）：还没有帧就显示「生成中」而不是「没有素材」
const tryonPending = computed(() => tryonSource.value === 'ai' && tryonFrames.value.length === 0)
function reloadProduct() {
  try { window.location.reload() } catch (e) { /* ignore */ }
}

const tryonFrames = computed(() => {
  const raw = (data.value && (data.value.tryonViews || data.value.tryon_views)) || []
  const arr = Array.isArray(raw) ? raw : []
  return arr
    .filter((f) => f && f.url)
    .map((f) => {
      const u = String(f.url)
      const ang = Number(f.angle) || 0
      return {
        angle: ang,
        label: f.label || (ang === 0 ? '正面' : (ang > 0 ? '右侧 ' + ang + '°' : '左侧 ' + (-ang) + '°')),
        url: u.startsWith('/') ? 'https://520.baby' + u : u,
      }
    })
    .sort((a, b) => a.angle - b.angle)
})

// 默认停在正面（0°），没有正面帧则停在中间帧
watch(tryonFrames, (list) => {
  if (!list.length) { t2dIndex.value = 0; return }
  const i = list.findIndex((f) => f.angle === 0)
  t2dIndex.value = i >= 0 ? i : Math.floor(list.length / 2)
}, { immediate: true })

const setT2dIndex = (i) => {
  const n = tryonFrames.value.length
  if (!n) return
  t2dIndex.value = Math.min(n - 1, Math.max(0, i))
}

const preloadTryon = () => {
  tryonFrames.value.forEach((f) => { const im = new Image(); im.src = f.url })
}

const onT2dDown = (e) => {
  if (!tryonFrames.value.length) return
  t2dDrag.active = true
  t2dDrag.startX = e.clientX
  t2dDrag.startIndex = t2dIndex.value
  t2dTouched.value = true
  try { e.currentTarget.setPointerCapture(e.pointerId) } catch (err) {}
}

const onT2dMove = (e) => {
  if (!t2dDrag.active) return
  const w = (t2dStageRef.value && t2dStageRef.value.clientWidth) || 320
  const span = Math.max(1, tryonFrames.value.length - 1)
  const step = w / span
  const delta = e.clientX - t2dDrag.startX
  // 向右拖 → 往前面的角度走（-90 左侧面），与「推动物体旋转」的直觉一致
  setT2dIndex(t2dDrag.startIndex - Math.round(delta / step))
}

const onT2dUp = () => { t2dDrag.active = false }

// 轮播无图时的占位底色（按索引轮换，避免死板）
const bannerFallback = (i) => {
  const sets = [
    'linear-gradient(160deg,#E8EFE2,#CBDCC2)',
    'linear-gradient(160deg,#F2E9E4,#DCC9BE)',
    'linear-gradient(160deg,#E6E9F0,#C6CDDA)',
  ]
  return sets[i % sets.length]
}

// 颜色工具：把 'r,g,b' 往白色方向提亮 k（0-1）
const lightenRgb = (rgb, k) =>
  String(rgb)
    .split(',')
    .map((v) => Math.round(Number(v) + (255 - Number(v)) * k))
    .join(',')

// 黄色框毛玻璃渐变：跟随 Banner 主色动态生成（不写死色值）
const frostStyle = computed(() => {
  const base = bannerTint.value || '214,226,206'
  const c1 = lightenRgb(base, 0.46)
  const c2 = lightenRgb(base, 0.78)
  return {
    // 2026-11-07：降低不透明度让主图透上来，才看得出「毛玻璃」而不是一条实色带
    background: `linear-gradient(180deg, rgba(${c1},0.60) 0%, rgba(${c2},0.78) 52%, rgba(255,252,249,0.97) 100%)`,
  }
})

// RGB → HSL → RGB：只提饱和度，不动色相（毛玻璃底色要「像主图」而不是「像水泥」）
function boostSaturation({ r, g, b }, factor = 1.7) {
  const R = r / 255, G = g / 255, B = b / 255
  const mx = Math.max(R, G, B), mn = Math.min(R, G, B)
  const l = (mx + mn) / 2
  let h = 0, s = 0
  if (mx !== mn) {
    const d = mx - mn
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
    if (mx === R) h = ((G - B) / d + (G < B ? 6 : 0)) / 6
    else if (mx === G) h = ((B - R) / d + 2) / 6
    else h = ((R - G) / d + 4) / 6
  }
  s = Math.min(0.55, Math.max(0.2, s * factor))   // 太低发灰，太高发荧光
  const hue2rgb = (p0, q0, t) => {
    let t2 = t
    if (t2 < 0) t2 += 1
    if (t2 > 1) t2 -= 1
    if (t2 < 1 / 6) return p0 + (q0 - p0) * 6 * t2
    if (t2 < 1 / 2) return q0
    if (t2 < 2 / 3) return p0 + (q0 - p0) * (2 / 3 - t2) * 6
    return p0
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p0 = 2 * l - q
  return {
    r: hue2rgb(p0, q, h + 1 / 3) * 255,
    g: hue2rgb(p0, q, h) * 255,
    b: hue2rgb(p0, q, h - 1 / 3) * 255,
  }
}

// 从图片动态取主色（同源图片走 canvas；跨域/失败一律回落默认淡色）
function extractTint(url) {
  return new Promise((resolve) => {
    if (!url) return resolve('')
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const size = 24
        const cv = document.createElement('canvas')
        cv.width = size
        cv.height = size
        const ctx = cv.getContext('2d')
        ctx.drawImage(img, 0, 0, size, size)
        const d = ctx.getImageData(0, 0, size, size).data
        // 主色提取：按色相分桶 + 饱和度加权，避免主图偏白时取到「死白」而回落写死色
        const bins = new Map()
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 128) continue
          const r0 = d[i], g0 = d[i + 1], b0 = d[i + 2]
          const mx = Math.max(r0, g0, b0), mn = Math.min(r0, g0, b0)
          if (mx < 60) continue                              // 过暗区域（夜景/阴影）会把主色拉成灰黑
          const sat = mx === 0 ? 0 : (mx - mn) / mx
          if (sat < 0.12) continue                           // 近灰/近白，不参与主色
          let hue = 0
          const dl = mx - mn
          if (mx === r0) hue = ((g0 - b0) / dl + (g0 < b0 ? 6 : 0)) * 60
          else if (mx === g0) hue = ((b0 - r0) / dl + 2) * 60
          else hue = ((r0 - g0) / dl + 4) * 60
          const key = Math.floor(hue / 30) % 12                  // 12 个色相桶
          const cur = bins.get(key) || { r: 0, g: 0, b: 0, w: 0 }
          const w = sat * (0.4 + mx / 255)                   // 饱和度 + 亮度共同加权，越鲜明越代表主色
          cur.r += r0 * w; cur.g += g0 * w; cur.b += b0 * w; cur.w += w
          bins.set(key, cur)
        }
        let best = null
        for (const v of bins.values()) if (!best || v.w > best.w) best = v
        if (!best || !best.w) return resolve('')
        // 取到的主色往往是「照片平均色」，饱和度偏低（灰扑扑）——
        // 这里只做色相保真、饱和度提纯，让毛玻璃层读得出主图气质（不写死任何色值）
        const avg = { r: best.r / best.w, g: best.g / best.w, b: best.b / best.w }
        const boosted = boostSaturation(avg, 1.75)
        resolve(`${Math.round(boosted.r)},${Math.round(boosted.g)},${Math.round(boosted.b)}`)
      } catch (e) {
        resolve('')
      }
    }
    img.onerror = () => resolve('')
    img.src = url
  })
}

// 图片可用性探测：后台若填了失效地址（如已下线的 CDN），不让页面留白块，
// 探测失败的直接剔除，交给空态占位（2026-11-07）
const probeImage = (url) => new Promise((resolve) => {
  if (!url) return resolve(false)
  const im = new Image()
  im.onload = () => resolve(true)
  im.onerror = () => resolve(false)
  im.src = url
})

watch(() => (data.value && data.value.photos), async (list) => {
  if (!list || !list.length) return
  const flags = await Promise.all(list.map((p) => probeImage(p.url)))
  if (flags.every(Boolean)) return
  const kept = list.filter((_, i) => flags[i])
  const curCover = (data.value && data.value.coverImage) || ''
  const coverStillOk = kept.some((p) => p.url === curCover)
  data.value = {
    ...data.value,
    photos: kept,
    coverImage: coverStillOk ? curCover : ((kept[0] && kept[0].url) || '')
  }
})

// Banner 换图 → 重新取色（换图自动换过渡色系）
watch(bannerImages, async (list) => {
  const first = (list && list[0]) || ''
  bannerTint.value = first ? await extractTint(first) : ''
}, { immediate: true })

// 轮播自动播放（>1 张才转）
watch(bannerImages, (list) => {
  if (carouselTimer) { clearInterval(carouselTimer); carouselTimer = null }
  bannerIndex.value = 0
  if (!list || list.length < 2) return
  carouselTimer = setInterval(() => {
    bannerIndex.value = (bannerIndex.value + 1) % list.length
  }, 4200)
}, { immediate: true })

// ========== 状态 ==========
const scrollBody = ref(null)
// 沐燊 7/11 20:04 优化：收藏状态 localStorage 跨刷新持久化
const FAVS_DETAIL_KEY = 'sweet_detail_favs_v1'
const loadDetailFavs = () => {
  try { const raw = localStorage.getItem(FAVS_DETAIL_KEY); return raw ? JSON.parse(raw) : {} } catch (e) { return {} }
}
const navFav = ref(false)
const btmFav = ref(false)
const showBackTop = ref(false)
const faqOpen = reactive({})
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

// ========== Hero 渐变背景 ==========
// 商家实景大图：取店内首个有图商品的封面（后台可配置，无图则落占位）
// 未央 2026-12-29 · 套餐化改版：以下区块数据全部来自 content 映射（预览与线上同源）
const packageVersions = computed(() => (data.value && data.value.packageVersions) || [])
const archive = computed(() => (data.value && data.value.archive) || { categoryGroup: '', scenes: [], items: [] })
const hasArchive = computed(() => !!(archive.value.categoryGroup || archive.value.scenes.length || archive.value.items.length))
const posters = computed(() => (data.value && data.value.posters) || [])
const feedback = computed(() => (data.value && data.value.feedback) || { text: '', images: [] })
const recommendList = computed(() => (data.value && data.value.youMayLike) || [])

const merchantPhoto = computed(() => {
  const list = (data.value && data.value._shopProducts) || []
  for (const p of list) {
    if (p.cover_image_url) return p.cover_image_url
    if (Array.isArray(p.images)) {
      const hit = p.images.filter(Boolean)[0]
      if (hit) return hit
    }
  }
  return ''
})
const merchantPhotoStyle = computed(() => merchantPhoto.value
  ? { background: `url(${merchantPhoto.value}) center/cover no-repeat` }
  : {})

const heroBgStyle = computed(() => {
  if (mode.value === 'merchant' && data.value.themeBg) {
    return {
      background: `linear-gradient(180deg, ${adjustColor(data.value.themeBg)} 0%, ${data.value.themeBg} 55%, #ffffff 100%)`
    }
  }
  return {}
})

// 调整 hex 的 helper
function adjustColor(gradient) {
  // 简单提取用色 themeBg 第 2 段颜色作开始
  const match = gradient.match(/#[0-9a-f]{6}/gi)
  return match?.[0] || '#E4EEE0'
}

// ========== 加载数据 ==========
const loadData = async () => {
  // P2-4X · preview 模式优先(从 sessionStorage 读草稿,不变)
  if (isPreview.value) {
    try {
      const stored = sessionStorage.getItem('good-item-preview-draft')
      if (stored) {
        const draft = JSON.parse(stored)
        // 未央 2026-12-29 · 预览改为走 mapDetailV2（与线上 /:id/detail 同一映射，保证预览=上线）
        const slot = (i) => (draft.images && draft.images[i]) || ''
        const imgs = (draft.images || []).filter(Boolean)
        const banner = [slot(0), slot(1), slot(2)].filter(Boolean)
        const promo = slot(3) || ''
        const grid4 = [slot(4), slot(5), slot(6), slot(7)]
        const review = slot(9) || slot(8) || ''
        const payload = {
          content: {
            title: draft.title || '',
            title_en: draft.titleEn || '',
            price_low: draft.price,
            price_high: draft.price,
            tags: draft.tags || [],
            intro: draft.content || '',
            review_text: draft.reviewText || '',
            faqs: draft.faqs || [],
            profile: draft.profile || {},
            package_versions: draft.packageVersions || [],
            posters: draft.posters || [],
            feedback: draft.feedback || {},
            after_sale: draft.afterSale || '',
            brand_idea: draft.brandIdea || '',
          },
          derived: { banner, promo, grid4, review },
          goods: { nickname: '', view_count: 0 },
          recommend: [],
        }
        data.value = mapDetailV2(payload) || MOCK_PRODUCT
        if (imgs.length) data.value.coverImage = imgs[0]
        heroEmoji.value = '🍃'
        console.log('[preview] 从 sessionStorage 加载:', draft.title)
        return
      }
    } catch (e) {
      console.warn('[preview] sessionStorage 读取失败:', e)
    }
    data.value = MOCK_PRODUCT
    heroEmoji.value = '🍃'
    return
  }
  if (mode.value === 'product') {
    data.value = MOCK_PRODUCT
    heroEmoji.value = '🍃'
  } else {
    // 商家 mode：从 path 拿 code 和 id
    const code = route.params.code
    const id = route.params.id

    // 这里简化处理：从 MARKET_BLOCKS 拿真实商家数据
    // 但因为路由没传商品细节，只显示商家级
    // 直接 fallback 到默认或者按名匹配
    const merchantKey = Object.keys(MOCK_MERCHANT_BY_NAME).find(name => id && id.includes(name)) || '__default__'
    data.value = MOCK_MERCHANT_BY_NAME[merchantKey] || MOCK_MERCHANT_BY_NAME.__default__

    // 尝试从真 mock 里取数据
    try {
      const realMerchant = findMerchantInMock(id)
      if (realMerchant) {
        // 用真商家数据填充
        data.value = {
          ...data.value,
          priceLow: realMerchant.products?.[0]?.price?.replace(/[^0-9]/g, '') || data.value.priceLow,
          title: realMerchant.merchant.name,
          subtitle: realMerchant.merchant.subtitle,
          themeBg: realMerchant.bannerBg,
          specs: realMerchant.products.map(p => ({
            icon: p.icon,
            label: p.name,
            price: p.price
          })),
          heroIcon: realMerchant.decoEmoji?.[0] || '🏪'
        }
        heroEmoji.value = realMerchant.decoEmoji?.[0] || '🏪'
      }
    } catch (e) {}
  }
}

const findMerchantInMock = (id) => {
  // 因路由限制，从 import 拿全部数据然后匹配
  // 这里只 fallback 简化
  return null
}

// ========== 操作 ==========
// 切换 Tab：内容容器回顶，避免上一 Tab 的滚动位置带过来（空屏）
const switchTab = (t) => {
  tab.value = t
  const el = tabBodyRef.value
  if (el) el.scrollTop = 0
  // 进试穿 Tab 先把多视图全部预加载，拖动时不卡帧
  if (t === 'tryon') preloadTryon()
}

const showToast = (msg) => {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 1500)
}

const goBack = () => router.back()

// 未央 2026-10-08 · P1-2: preview 模式下返回发布编辑页
function goBackToEdit() {
  sessionStorage.removeItem('good-item-preview-draft')  // 清掉预览临时数据
  router.push('/good-item-publish')
}

const persistFav = (val) => {
  try {
    const all = loadDetailFavs()
    all[route.path] = val
    localStorage.setItem(FAVS_DETAIL_KEY, JSON.stringify(all))
  } catch (e) {}
}

const toggleNavFav = () => {
  navFav.value = !navFav.value
  persistFav(navFav.value)
  showToast(navFav.value ? '已收藏' : '已取消收藏')
}

const toggleBtmFav = () => {
  btmFav.value = !btmFav.value
  persistFav(btmFav.value)
  showToast(btmFav.value ? '已收藏' : '已取消收藏')
}

const toggleFaq = (idx) => {
  faqOpen[idx] = !faqOpen[idx]
}

const backToTop = () => {
  if (scrollBody.value) scrollBody.value.scrollTo({ top: 0, behavior: 'smooth' })
}

const onScroll = () => {
  if (!scrollBody.value) return
  showBackTop.value = scrollBody.value.scrollTop > 500
}

// 跳转商品详情
const goProduct = (merchantTitle, product) => {
  if (mode.value !== 'merchant' || !product) return
  // 2026-11-07：有真实商品 id 时直接进商家商品详情（?src=mp 区分 id 空间）
  if (product.id) {
    router.push(`/product/${product.id}?src=mp`)
    return
  }
  {
    const productId = `${merchantTitle}_${product.label}`.replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, '_')
    router.push(`/product/${productId}`)
  }
}

// 监听路由变化重新加载数据
watch(() => route.fullPath, () => {
  tab.value = 'intro'
  bannerIndex.value = 0
  loadData()
  // 恢复该路由的收藏状态
  const all = loadDetailFavs()
  const key = route.path
  navFav.value = !!all[key]
  btmFav.value = !!all[key]
}, { immediate: true })// P2-4X · 真实数据获取(非 preview 模式)
// 相似商品：同店铺其它商品（真实数据填充，失败则整段不渲染）
async function fillSimilar(merchantId, selfId) {
  if (!merchantId) return
  try {
    const shop = await merchantShopApi.detail(merchantId)
    const list = ((shop && shop.products) || [])
      .filter((p) => Number(p.id) !== selfId)
      .slice(0, 4)
      .map((p) => ({
        id: p.id,
        name: p.name || '',
        img: p.cover_image_url || (Array.isArray(p.images) && p.images[0]) || '',
        priceRange: p.price === null || p.price === undefined
          ? '面议'
          : ('¥ ' + Number(p.price).toLocaleString() + ' 起'),
      }))
    if (list.length) data.value = { ...data.value, youMayLike: list }
  } catch (e) {
    console.warn('[ProductDetail] 相似商品加载失败:', e.message)
  }
}

async function loadRealData() {
  if (isPreview.value) return  // preview 走 sessionStorage
  const id = route.params.id
  if (!id) return
  dataLoading.value = true
  const fromMarket = String(route.query.src || '') === 'mp'   // 甜蜜集市商品卡入口
  try {
    // 商家详情（/market/:code/:id）：走商家店铺接口，不能被 good_items 的同号 id 覆盖
    if (mode.value === 'merchant') {
      // 路由 /market/:code/:id 中 code = 业态、id = 商家 id（接口同时支持 id / subdomain）
      const key = route.params.id || route.params.code
      if (key) {
        const shop = await merchantShopApi.detail(key)
        const mapped = mapMerchantShop(shop)
        if (mapped) {
          data.value = mapped
          dataIsReal.value = true
          console.log('[ProductDetail] 商家店铺已加载,key=' + key)
        }
      }
      return
    }
    if (fromMarket) {
      const mp = await marketProductApi.detail(id)
      const mapped = mapMarketProduct(mp)
      if (mapped) {
        data.value = mapped
        dataIsReal.value = true
        console.log('[ProductDetail] 商家商品已加载,id=' + id)
        // 相似商品：同店其它在售商品（全部真实数据）
        fillSimilar(mp.merchant_id, Number(id))
      }
      return
    }
    // 2026-12-17 · 模板化 v1 优先：/api/good-items/:id/detail（template + content + derived）
    try {
      const payload = await goodItemDetailApi.detail(id)
      const mapped = mapDetailV2(payload)
      if (mapped) {
        pdTemplate.value = payload.template || null
        data.value = mapped
        dataIsReal.value = true
        console.log('[ProductDetail] v2 模板详情已加载,id=' + id + ', template=' + mapped._templateCode)
        return
      }
    } catch (e2) {
      if (!e2.notFound) console.warn('[ProductDetail] v2 detail 失败,回退旧接口:', e2.message)
      pdTemplate.value = null
    }
    const apiData = await goodItemsApi.fullDetail(id)
    if (apiData) {
      const mapped = mapToProductDetail(apiData)
      if (mapped) {
        data.value = mapped
        dataIsReal.value = true
        console.log('[ProductDetail] 真实数据已加载(旧 full 接口),id=' + id)
      }
    }
  } catch (e) {
    console.warn('[ProductDetail] API 失败,用 MOCK 兜底:', e.message)
    dataIsReal.value = false
  } finally {
    dataLoading.value = false
  }
}



onMounted(async () => {
  loadData()        // preview 模式 + 收藏 / 滚动 / faq 状态
  await loadRealData()  // 真实数据(M3)
})

onUnmounted(() => {
  clearTimeout(toastTimer)
  if (carouselTimer) { clearInterval(carouselTimer); carouselTimer = null }
})
</script>

<style scoped>
/* ===== CSS Variables（设计稿 3d1bc0e8 完整复刻）===== */
.page-wrapper {
  display: flex;
  flex-direction: column;
  height: 100vh;
  position: relative;
  /* 沐燊 7/12 23:09：联盟点评右侧允许轻微溢出，容器横向隐藏滚动条 */
  overflow-x: hidden;

  --grad-top: #E4EEE0;
  --grad-mid: #C2DABC;
  --grad-low: #A4C69C;
  --bg-white: #FFFFFF;
  --card: #FFFFFF;
  --card-r: 16px;
  --card-shadow: 0 2px 14px rgba(0,0,0,0.05);

  --tx-1: #333333;
  --tx-2: #777777;
  --tx-3: #AAAAAA;
  --card-divider: #F5F2EF;

  --pill-bg: #F2F0ED;
  --pill-border: #E4E0DC;
  --pill-active-bg: #EDF2EB;
  --pill-active-border: #C2D4BC;
  --pill-active-text: #5C7A54;

  --badge-bg: #F0F4EE;
  --badge-text: #7A9E72;

  --section-bar: #8CB484;
  --btn-light: #8BB884;
  --btn-deep: #5A8454;

  --hero-tag-bg: rgba(255,255,255,0.22);
  --hero-tag-text: rgba(255,255,255,0.92);

  --safe-bottom: env(safe-area-inset-bottom, 0px);

  font-family: 'Noto Sans SC', 'PingFang SC', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--tx-1);
  max-width: 414px;
  margin: 0 auto;
  background: var(--bg-white);
}

/* ===== Scroll Body ===== */
.scroll-body {
  flex: 1;
  padding-bottom: 68px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}
.scroll-body::-webkit-scrollbar { display: none; }
.scroll-body { -ms-overflow-style: none; scrollbar-width: none; }

.upper-section { display: flex; flex-direction: column; }

.lower-section {
  background: var(--bg-white);
  padding: 0 0 20px;
}

/* ===== Wcard 公用卡片 ===== */
.wcard {
  width: calc(100% - 24px);
  margin: 10px auto 0;
  background: var(--card);
  border-radius: var(--card-r);
  padding: 16px;
  box-shadow: var(--card-shadow);
}
.sec-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--tx-1);
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.sec-title::before {
  content: '';
  width: 3px;
  height: 16px;
  background: var(--section-bar);
  border-radius: 2px;
  flex-shrink: 0;
}

/* ===== Hero Carousel ===== */
.hero-carousel {
  width: 100%;
  height: min(52vh, 420px);
  min-height: 280px;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: linear-gradient(180deg, var(--grad-top) 0%, var(--grad-mid) 55%, #A0C898 85%, #8CB884 100%);
  padding-bottom: 55px;
}

.hero-nav {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 71px;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 12px; z-index: 20;
}
.nav-btn {
  width: 44px; height: 44px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; border-radius: 50%;
  background: rgba(255,255,255,0.22);
  border: none;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: background 0.2s;
}
.nav-btn:active { background: rgba(255,255,255,0.4); }
.nav-btn svg { width: 22px; height: 22px; color: #fff; }
.nav-btn.fav-active svg { fill: #fff; }

.hero-ground {
  position: absolute;
  bottom: 0; left: -20%; right: -20%;
  height: 90px;
  background: radial-gradient(ellipse 80% 60% at 50% 100%, rgba(90,140,80,0.35) 0%, rgba(120,170,100,0.15) 60%, transparent 100%);
  pointer-events: none;
  z-index: 1;
}
.hero-glow {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -55%);
  width: 220px; height: 220px;
  background: radial-gradient(circle, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.08) 50%, transparent 70%);
  pointer-events: none;
  z-index: 2;
}

.hero-center {
  position: relative;
  z-index: 3;
  margin-bottom: 12px;
}


/* 商家模式：logo 居中展示 */
.merchant-logo {
  width: 220px; height: 220px;
  border-radius: 24px;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  color: #fff;
  box-shadow: 0 8px 32px rgba(0,0,0,0.25), inset 0 2px 8px rgba(255,255,255,0.15);
  position: relative;
  overflow: hidden;
}
.merchant-emoji { font-size: 84px; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.2)); }
.merchant-name-overlay {
  position: absolute;
  bottom: 16px; left: 0; right: 0;
  text-align: center;
  font-size: 13px; font-weight: 600;
  text-shadow: 0 2px 8px rgba(0,0,0,0.4);
  padding: 0 12px;
}

.hero-leaf {
  position: absolute;
  font-size: 42px; opacity: 0.14;
  filter: blur(2px); pointer-events: none;
  z-index: 2;
}
.hero-leaf.l1 { top: 8%; left: 8%; transform: rotate(-20deg); }
.hero-leaf.l2 { bottom: 25%; right: 6%; transform: rotate(15deg); font-size: 34px; }
.hero-leaf.l3 { top: 18%; right: 10%; transform: rotate(35deg); font-size: 26px; }
.hero-leaf.l4 { bottom: 32%; left: 10%; transform: rotate(-8deg); font-size: 36px; }

.hero-dots {
  position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%);
  display: flex; gap: 6px; z-index: 4;
}
.hero-dots span { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,0.4); }
.hero-dots span.active { background: #fff; width: 18px; border-radius: 3px; }

/* ===== Mask Area ===== */
/* 沐燊 7/12 22:39 设计稿 v2 改动一：显式 overflow: visible */
.mask-area {
  background: linear-gradient(180deg, var(--grad-mid) 0%, var(--grad-low) 60%, var(--bg-white) 100%);
  padding: 0 12px;
  overflow: visible;
}
/* 沐燊 7/12 22:39 设计稿 v2 改动一：白卡向下溢出 110px，消除硬切割 */
.mask-area .wcard {
  position: relative;
  z-index: 5;
  margin-bottom: -110px;
}
.mask-area .wcard:first-child { margin-top: 0; }

.hero-info { padding: 14px 20px 18px; }
.price-row { display: flex; align-items: baseline; gap: 2px; margin-bottom: 8px; }
.price-sym { font-size: 15px; font-weight: 700; color: #fff; line-height: 24px; }
.price-val { font-size: 26px; font-weight: 700; color: #fff; line-height: 28px; letter-spacing: -0.5px; }
.p-name-cn { font-size: 16px; font-weight: 600; color: #fff; line-height: 22px; margin-bottom: 4px; }
.p-name-en { font-size: 12px; color: rgba(255,255,255,0.7); line-height: 16px; margin-bottom: 10px; letter-spacing: 0.3px; }
.p-tags { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.htag {
  display: inline-flex; align-items: center; gap: 3px;
  padding: 3px 10px; border-radius: 12px;
  background: var(--hero-tag-bg);
  font-size: 11px; color: var(--hero-tag-text);
  line-height: 16px; white-space: nowrap;
}
.htag svg { width: 12px; height: 12px; color: rgba(255,255,255,0.7); }

/* ===== Spec Tabs / Shop / Opts ===== */
.spec-tabs {
  display: flex;
  border-bottom: 1px solid var(--card-divider);
  margin: -16px -16px 0;
  padding: 0 16px;
}
.spec-tab {
  flex: 1; height: 50px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; position: relative; transition: all 0.2s;
}
.spec-tab span { font-size: 14px; font-weight: 500; color: var(--tx-3); transition: all 0.2s; }
.spec-tab.active span { color: var(--tx-1); font-weight: 600; }
.spec-tab::after {
  content: ''; position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 24px; height: 3px; background: transparent; border-radius: 2px; transition: background 0.2s;
}
.spec-tab.active::after { background: var(--pill-active-border); }

.shop-row { display: flex; align-items: center; gap: 6px; padding: 12px 0 10px; }
.shop-ico {
  width: 18px; height: 18px; background: var(--pill-active-border);
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
}
.shop-ico svg { width: 10px; height: 10px; color: #fff; }
.shop-txt { font-size: 12px; color: var(--tx-2); }

.spec-opts { display: flex; flex-wrap: wrap; gap: 8px; padding-bottom: 12px; }
.spec-opt {
  height: 32px; padding: 0 14px;
  border: 1px solid var(--pill-border); border-radius: 16px;
  display: flex; align-items: center;
  font-size: 12px; color: var(--tx-2);
  cursor: pointer; transition: all 0.2s; white-space: nowrap;
  background: var(--pill-bg);
}
.spec-opt:active { background: #EAE7E3; }
.spec-opt.active {
  border-color: var(--pill-active-border);
  color: var(--pill-active-text);
  background: var(--pill-active-bg);
  font-weight: 500;
}

/* 商家 mode · 商品 mini-list */
.merchant-products {
  display: flex; flex-direction: column; gap: 10px;
  padding-bottom: 12px;
}
.mp-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--pill-bg);
  cursor: pointer; transition: all 0.15s;
}
.mp-item:active { background: #EAE7E3; }
.mp-emoji {
  font-size: 24px;
  width: 40px; height: 40px;
  background: #fff; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.mp-info { flex: 1; min-width: 0; }
.mp-name { font-size: 13px; color: var(--tx-1); font-weight: 500; margin-bottom: 4px; }
.mp-price { font-size: 13px; color: var(--pill-active-text); font-weight: 700; }

/* ===== Review Section (white card) ===== */
.review-sec {
  padding: 14px 0 2px;
  border-top: 1px solid var(--card-divider);
  margin-top: 4px;
}
.review-sec-title {
  font-size: 14px; font-weight: 600; color: var(--tx-1);
  margin-bottom: 10px;
  display: flex; align-items: center; justify-content: space-between;
}
.review-sec-title .arrow-r {
  width: 28px; height: 19px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
}
.review-sec-title .arrow-r svg { width: 14px; height: 14px; color: var(--tx-3); }
.rv-item { display: flex; gap: 8px; margin-bottom: 10px; }
.rv-item:last-child { margin-bottom: 0; }
.rv-avatar {
  width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
  background: var(--pill-bg);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
}
.rv-avatar svg { width: 16px; height: 16px; color: var(--tx-3); }
.rv-body { flex: 1; min-width: 0; }
.rv-name { font-size: 12px; color: var(--tx-2); font-weight: 500; margin-bottom: 4px; }
.rv-text {
  font-size: 12px; color: var(--tx-1); line-height: 18px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ===== Hero Full Photo ===== */
/* 沐燊 7/12 22:39 设计稿 v2 改动二：同步向下拉伸 75px，白卡净增量 = 大图增量 */
.hero-full-photo {
  width: 100%;
  height: calc(68vh + 75px);
  background: linear-gradient(135deg, #D8E4D4, #C0D4B8);
  overflow: hidden;
  position: relative;
}
.hero-full-photo .photo-placeholder {
  width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  flex-direction: column; gap: 8px;
}
.hero-full-photo .photo-placeholder .ph-icon {
  width: 48px; height: 48px;
  border: 2px solid rgba(255,255,255,0.3);
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
}
.hero-full-photo .photo-placeholder .ph-icon svg { width: 24px; height: 24px; color: rgba(255,255,255,0.5); }
.hero-full-photo .photo-placeholder span { color: rgba(255,255,255,0.45); font-size: 12px; }

/* ===== Photo Grid 4 (商品 mode) ===== */
/* 沐燊 7/12 22:48 商品实拍四宫格调整：
   - 去圆角（border-radius: 0）
   - 缩小格子间距（gap: 8 → 4）
   - 收窄左右外边距（负 margin 突破 .wcard 的 16px padding）
   上下 margin 保持原样 */
.photo-grid-4 {
  display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin-top: 12px;
  margin-left: -16px;
  margin-right: -16px;
  width: calc(100% + 32px);
}
.photo-grid-item {
  aspect-ratio: 1; border-radius: 0; overflow: hidden;
  background: linear-gradient(135deg, #EAE6E0, #DDD8D2);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: transform 0.15s;
}
.photo-grid-item:active { transform: scale(0.97); }
.photo-grid-item .ph-label { color: var(--tx-3); font-size: 11px; opacity: 0.5; }

/* ===== Merchant Product Grid (商家 mode) ===== */
.merchant-product-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 12px;
}
.mpg-item {
  background: #FAFAF8;
  border-radius: 12px;
  padding: 12px 8px;
  cursor: pointer;
  transition: transform 0.15s;
  text-align: center;
}
.mpg-item:active { transform: scale(0.97); background: #f0f0f0; }
.mpg-icon {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  margin-bottom: 8px;
}
.mpg-name {
  font-size: 12px;
  color: var(--tx-1);
  font-weight: 500;
  margin-bottom: 4px;
  line-height: 1.4;
  height: 2.8em;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.mpg-price {
  font-size: 13px;
  color: var(--pill-active-text);
  font-weight: 700;
}

/* ===== Archive ===== */
.archive-row {
  display: flex; align-items: baseline;
  padding: 9px 0;
  border-bottom: 0.5px solid var(--card-divider);
  font-size: 13px; line-height: 20px;
}
.archive-row:last-of-type { border-bottom: none; }
.archive-label { color: var(--tx-3); width: 100px; flex-shrink: 0; }
.archive-value { color: var(--tx-1); flex: 1; font-weight: 500; }
.bless-count { color: var(--pill-active-text); font-weight: 700; }

.detail-banners { margin-top: 14px; display: flex; flex-direction: column; gap: 8px; }
.detail-banner {
  width: 100%; height: 72px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  color: var(--tx-3); font-size: 11px; opacity: 0.4;
  background: linear-gradient(90deg, #ECEAE6, #E2DFDA, #ECEAE6);
}
.detail-banner:nth-child(2) { background: linear-gradient(90deg, #E4E8EC, #DADFE5, #E4E8EC); }
.detail-banner:nth-child(3) { background: linear-gradient(90deg, #ECE4E8, #E2DADFE, #ECE4E8); }

/* ===== Review Featured Card ===== */
/* 沐燊 7/12 23:09 联盟点评调整：
   - 左侧保留圆角、右侧去圆角（border-radius: 16px 0 0 16px）
   - 右侧外边距压缩，允许区块右侧轻微溢出屏幕（margin-right: -16px）
   - 上层容器 .page-wrapper 提供 overflow-x: hidden 防止横向滚动条
   - 商家端拖拽自定义区 → 静态锁定，浏览端不可拖（已通过 .rf-right overflow: hidden 保证） */
.review-featured-card {
  width: calc(100% - 12px + 16px);
  margin: 10px 0 0 12px;
  background: var(--card);
  border-radius: 16px 0 0 16px;
  box-shadow: var(--card-shadow);
  height: 68vh;
  display: flex; overflow: hidden; padding: 0;
}
.rf-left {
  flex: 0 0 65%;
  padding: 28px 20px;
  display: flex; flex-direction: column; justify-content: center;
  min-width: 0;
}
.rf-badge-row { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
.rf-badge {
  font-size: 10px; color: var(--badge-text); background: var(--badge-bg);
  padding: 3px 8px; border-radius: 8px; font-weight: 500;
}
.rf-author {
  font-size: 15px; font-weight: 600; color: var(--tx-1);
  margin-bottom: 12px; line-height: 22px;
}
.rf-text {
  font-size: 13px; color: var(--tx-2); line-height: 22px;
  display: -webkit-box; -webkit-line-clamp: 6; -webkit-box-orient: vertical;
  overflow: hidden;
}
.rf-divider {
  width: 32px; height: 3px; background: var(--section-bar);
  border-radius: 2px; margin-top: 20px;
}
.rf-right {
  flex: 0 0 35%;
  position: relative;
  overflow: hidden;
}
.rf-img-placeholder {
  width: 100%; height: 100%;
  background: linear-gradient(160deg, #E4ECE0 0%, #D0DEC8 40%, #B8D0B0 100%);
  display: flex; align-items: center; justify-content: center;
}
.rf-img-placeholder span { color: var(--tx-3); font-size: 11px; opacity: 0.35; }

/* ===== FAQ ===== */
.faq-item { border-bottom: 0.5px solid var(--card-divider); cursor: pointer; }
.faq-item:last-of-type { border-bottom: none; }
.faq-q {
  display: flex; align-items: center; justify-content: space-between;
  padding: 13px 0; font-size: 13px; font-weight: 500; color: var(--tx-1);
}
.faq-q svg { width: 14px; height: 14px; color: var(--tx-3); transition: transform 0.25s; flex-shrink: 0; }
.faq-item.open .faq-q svg { transform: rotate(180deg); }
.faq-a {
  max-height: 0; overflow: hidden; transition: max-height 0.3s ease;
  font-size: 12px; color: var(--tx-2); line-height: 20px;
}
.faq-item.open .faq-a { max-height: 200px; padding-bottom: 13px; }
/* 未央 2026-11-17 · modern-web-guidance:animate-to-intrinsic-sizes
   支持 interpolate-size 的浏览器(Chromium 129+)改为 height:0 -> auto 真动画,
   顺带去掉 200px 硬上限(长答案此前会被截断);不支持的浏览器保持上面的 max-height 兜底。 */
@supports (interpolate-size: allow-keywords) {
  .faq-a {
    interpolate-size: allow-keywords;
    height: 0; max-height: none;
    transition: height 0.3s ease;
  }
  .faq-item.open .faq-a { height: auto; max-height: none; }
}
.size-table-btn {
  width: 100%; margin-top: 14px; padding: 12px;
  border: 1px dashed var(--pill-border); border-radius: 12px;
  background: var(--pill-bg);
  font-size: 13px; color: var(--tx-2); font-weight: 500;
  display: flex; align-items: center; justify-content: center; gap: 6px;
  cursor: pointer; transition: all 0.2s;
}
.size-table-btn:active { background: #E8E5E1; }
.size-table-btn svg { width: 16px; height: 16px; color: var(--tx-3); }

.size-modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4); z-index: 150;
  opacity: 0; pointer-events: none; transition: opacity 0.3s;
}
.size-modal-overlay.show { opacity: 1; pointer-events: auto; }
.size-modal {
  position: fixed; bottom: 0; left: 50%; transform: translateX(-50%) translateY(100%);
  width: 100%; max-width: 414px;
  background: #fff; border-radius: 16px 16px 0 0;
  padding: 20px 16px 40px; z-index: 151;
  transition: transform 0.35s cubic-bezier(0.32, 0.72, 0, 1);
  max-height: 70vh; overflow-y: auto;
}
.size-modal-overlay.show .size-modal { transform: translateX(-50%) translateY(0); }
.size-modal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.size-modal-header h3 { font-size: 16px; font-weight: 700; }
.size-modal-close {
  width: 28px; height: 28px; border-radius: 50%;
  background: var(--pill-bg); display: flex; align-items: center; justify-content: center; cursor: pointer; border: none;
}
.size-modal-close svg { width: 16px; height: 16px; color: var(--tx-2); }
.size-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.size-table th, .size-table td { padding: 10px 8px; text-align: center; border: 0.5px solid var(--card-divider); }
.size-table th { background: #FAF9F7; color: var(--tx-3); font-weight: 500; }
.size-table td { color: var(--tx-1); }

.logo-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 4px;
}
.logo-cell {
  aspect-ratio: 3/2; border-radius: 12px;
  background: #FAFAF8; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 2px;
}
.logo-txt { font-weight: 700; font-size: 16px; color: var(--tx-1); letter-spacing: 1px; text-align: center; }
.logo-sub { font-size: 9px; color: var(--tx-3); letter-spacing: 0.5px; text-align: center; }

.like-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.like-item {
  cursor: pointer; border-radius: 12px; overflow: hidden;
  background: #FAFAF8; transition: transform 0.15s;
}
.like-item:active { transform: scale(0.97); }
.like-item-img {
  width: 100%; aspect-ratio: 1;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
}
.like-item-info { padding: 8px 10px 10px; }
.like-item-name {
  font-size: 12px; color: var(--tx-1); line-height: 16px; margin-bottom: 4px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.like-item-price { font-size: 13px; font-weight: 600; color: var(--tx-1); line-height: 16px; }

.bottom-spacer { height: 84px; }   /* 让开固定底部操作栏 68px */

/* ===== Bottom Bar ===== */
.bottom-bar {
  position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 100%; max-width: 414px; height: 68px;
  background: var(--card);
  border-top: 0.5px solid rgba(0,0,0,0.04);
  display: flex; align-items: center;
  padding: 0 8px; padding-bottom: var(--safe-bottom);
  z-index: 100;
}
.nav-preview-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: rgba(255,255,255,0.9);
  color: #FF6B9D;
  font-size: 12px;
  font-weight: 600;
  border-radius: 14px;
  backdrop-filter: blur(8px);
}
.btm-btn.btn-back-edit {
  flex: 1;
  background: linear-gradient(135deg, #FF6B9D, #E91E63);
  color: #fff;
  border: none;
  border-radius: 22px;
  padding: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  margin: 0 16px;
  font-family: inherit;
}
.btm-icon-btn {
  width: 50px; height: 37px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  cursor: pointer; gap: 2px; flex-shrink: 0;
  background: none; border: none; font-family: inherit;
}
.btm-icon-btn svg { width: 22px; height: 22px; color: var(--tx-2); }
.btm-icon-btn span { font-size: 10px; color: var(--tx-3); line-height: 14px; }
.btm-icon-btn.faved svg { color: var(--pill-active-text); fill: var(--pill-active-text); }
.btm-btn {
  flex: 1; height: 43px; border-radius: 22px;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; font-weight: 600; cursor: pointer;
  transition: all 0.15s; border: none; outline: none; gap: 5px; color: #fff;
}
.btm-btn:active { transform: scale(0.97); opacity: 0.9; }
.btm-btn svg { width: 16px; height: 16px; }
.btn-fav { background: var(--btn-light); margin-right: 6px; }
.btn-push { background: var(--btn-deep); }

.back-top {
  position: fixed; bottom: 84px; right: 16px;
  width: 36px; height: 36px;
  background: rgba(255,255,255,0.88); border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; z-index: 90;
  opacity: 0; transform: translateY(10px);
  transition: all 0.3s; pointer-events: none;
  border: none;
}
.back-top.show { opacity: 1; transform: translateY(0); pointer-events: auto; }
.back-top svg { width: 18px; height: 18px; color: var(--tx-2); }

.toast {
  position: fixed; top: 50%; left: 50%;
  transform: translate(-50%, -50%) scale(0.8);
  background: rgba(0,0,0,0.68); color: #fff;
  padding: 12px 24px; border-radius: 8px;
  font-size: 14px; z-index: 200;
  opacity: 0; transition: all 0.25s;
  pointer-events: none; white-space: nowrap;
}
.toast.show { opacity: 1; transform: translate(-50%, -50%) scale(1); }
/* ==================================================================
   2026-11-07 商品详情页改版 · 五段分层（绿 / 黄 / 红 / 粉 / 四宫格）
   ================================================================== */

/* ---------- 绿色框：顶部 Banner 轮播（68vh · 等高裁切不变形）---------- */
.pd-banner {
  position: relative;
  width: 100%;
  height: 68vh;
  min-height: 360px;
  overflow: hidden;
  background: linear-gradient(160deg, #E8EFE2, #CBDCC2);
  /* 2026-11-09：原来 z-index:0 形成层叠上下文，.pd-dots 永远被 .pd-frost(1) 盖住 →
     轮播指示器看不见。改成 auto，指示器按自身 z-index 压到毛玻璃之上 */
  z-index: auto;
}
.pd-slides { position: absolute; inset: 0; }
.pd-slide {
  position: absolute; inset: 0;
  background-position: center;
  background-size: cover;      /* 等高裁切、不变形 */
  background-repeat: no-repeat;
  opacity: 0;
  transition: opacity 0.5s ease;
}
.pd-slide.active { opacity: 1; }
.pd-slide-empty {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 10px;
  color: rgba(60, 80, 55, 0.5);
  font-size: 13px;
}
.pd-slide-empty-ico { font-size: 44px; opacity: 0.55; }

/* 返回 / 收藏：Banner 最顶层 */
.pd-nav {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 71px;
  padding: 0 12px;
  display: flex; align-items: center;
  z-index: 30;
}
.pd-nav-btn {
  background: rgba(0, 0, 0, 0.18);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

/* 轮播指示器（2026-11-09 沐燊参考图：半透明深色胶囊 + 当前页白色长条 + 其余小白点） */
.pd-dots {
  position: absolute;
  /* 压在主图下缘、贴住信息带上边；.pd-banner 的 z-index 已改成 auto，
     这里 z-index 20 保证不被 .pd-frost(1) 盖住 */
  left: 50%; bottom: 64px; transform: translateX(-50%);
  display: flex; align-items: center; justify-content: center;
  gap: 7px;
  height: 18px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(28, 28, 30, 0.34);
  backdrop-filter: blur(8px) saturate(1.1);
  -webkit-backdrop-filter: blur(8px) saturate(1.1);
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.16);
  z-index: 20;
}
.pd-dots span {
  width: 5px; height: 5px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.55);
  transition: all 0.28s ease;
  cursor: pointer;
}
.pd-dots span.active {
  width: 16px;
  background: rgba(255, 255, 255, 0.96);
}

/* ---------- 黄色框：毛玻璃悬浮过渡层（颜色由 Banner 主色动态生成）---------- */
/* 毛玻璃嵌套渐变层：承载价格/标题/英文/服务标签。2026-11-07 · 按沐燊要求去掉圆角，独立于白卡 */
.pd-frost {
  position: relative;
  z-index: 1;
  /* 2026-11-09 沐燊裁定：版面布局比例满意 → 保留 2026-11-07 定稿的 -92px 重叠，
     主图下缘遮挡由商家端「Banner 真机预览自查」提前规避（见 merchant/src/views/ProductCreate.vue） */
  margin-top: -92px;
  padding: 34px 16px 32px;
  border-radius: 0;
  backdrop-filter: blur(16px) saturate(1.05);
  -webkit-backdrop-filter: blur(16px) saturate(1.05);
  box-shadow: 0 -8px 26px rgba(90, 110, 85, 0.12);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%);
}
.pd-hero-info { position: relative; z-index: 2; }

/* 白色圆角悬浮信息卡：独立容器，压在毛玻璃层下缘 */
.pd-sheet-card {
  position: relative;
  z-index: 3;
  margin: -18px 14px 0;
  background: #fff;
  border-radius: 18px;
  padding: 0 16px 4px;
  box-shadow: 0 10px 30px rgba(78, 98, 74, 0.13), 0 1px 0 rgba(255, 255, 255, 0.9) inset;
}

/* ---------- 红色框：悬浮信息卡（内部独立滚动）---------- */
.pd-card {
  position: relative;
  z-index: 2;                            /* 压在毛玻璃层之上 */
  background: #fff;
  border-radius: 18px;
  padding: 16px 16px 4px;
  box-shadow: 0 10px 30px rgba(78, 98, 74, 0.13), 0 1px 0 rgba(255, 255, 255, 0.9) inset;
}

.pd-price-row {
  display: flex; align-items: baseline; gap: 2px;
  color: #C0392B;
  line-height: 1.1;
}
.pd-price-sym { font-size: 15px; font-weight: 600; }
.pd-price-val { font-size: 26px; font-weight: 700; letter-spacing: 0.5px; }
.pd-price-from { font-size: 12px; font-weight: 500; color: rgba(192, 57, 43, 0.75); margin-left: 3px; }

.pd-title {
  margin: 8px 0 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.34;
  color: #1F2A1C;
  letter-spacing: 0.4px;
}
.pd-title-en {
  margin-top: 5px;
  font-size: 12px;
  color: rgba(31, 42, 28, 0.5);
  letter-spacing: 0.6px;
  line-height: 1.4;
}
.pd-tags {
  margin-top: 10px;
  display: flex; flex-wrap: wrap; gap: 6px;
}
.pd-tag {
  font-size: 11px;
  padding: 3px 9px;
  border-radius: 3px;
  color: rgba(31, 42, 28, 0.72);
  background: rgba(255, 255, 255, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.85);
}

/* 白卡：Tab + 内容 + 配饰 + 评价入口 */
.pd-sheet {
  margin-top: 0;
  background: transparent;                /* 白卡已由 .pd-card 承载 */
  border-radius: 0;
  box-shadow: none;
  overflow: hidden;
}
.pd-tabs {
  display: flex;
  align-items: stretch;
  border-bottom: 1px solid #f2f2f2;
  padding: 0;
}
.pd-tab {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  text-align: center;
  padding: 14px 0 13px;
  font-size: 15px;
  color: #666;
  cursor: pointer;
  transition: color 0.2s;
}
.pd-tab.active { color: #1a1a1a; font-weight: 700; }
/* 两个 Tab 之间的竖分隔线（对照香水时代版式） */
.pd-tab-sep { align-self: center; width: 1px; height: 14px; background: #ececec; }
.pd-tab.active::after {
  content: '';
  position: absolute;
  left: 50%; bottom: 6px;
  transform: translateX(-50%);
  width: 22px; height: 2px;
  background: #1a1a1a;
  border-radius: 1px;
}

/* Tab 内容区：独立滚动容器（与页面主体滚动分层隔离） */
.pd-tab-body {
  max-height: 44vh;
  overflow-y: auto;
  overscroll-behavior: contain;          /* 不把滚动传给页面 */
  -webkit-overflow-scrolling: touch;
  padding: 14px 2px 6px;
}
.pd-tab-body.is-tryon { padding: 12px 2px 14px; max-height: 70vh; }
/* 试穿页：舞台锁定 3:4，不再用 max-height 压扁（压扁会把 1024x1365 的全身上身图裁掉裙摆） */
.pd-tab-body.is-tryon .pd-t2d-stage { max-height: none; }
.pd-tab-body::-webkit-scrollbar { width: 3px; }
.pd-tab-body::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.14); border-radius: 2px; }

.pd-intro p {
  margin: 0 0 11px;
  font-size: 14px;
  line-height: 1.85;
  color: #444;
  letter-spacing: 0.2px;
}
.pd-intro p:last-child { margin-bottom: 4px; }
.pd-empty-block {
  padding: 26px 0;
  text-align: center;
  font-size: 13px;
  color: #aaa;
}

/* 试穿 Tab：AI 3D 虚拟上身模块（AI 能力接入前的展示壳） */
.pd-tryon { display: flex; flex-direction: column; gap: 12px; }
.pd-tryon-stage {
  border-radius: 12px;
  padding: 26px 18px;
  text-align: center;
  background:
    radial-gradient(circle at 50% 22%, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0) 62%),
    linear-gradient(160deg, #F7F2EC 0%, #EFE6DA 100%);
  border: 1px dashed rgba(180, 150, 120, 0.4);
}
.pd-tryon-ico { font-size: 40px; margin-bottom: 8px; }
.pd-tryon-t { font-size: 15px; font-weight: 700; color: #4A3B2C; letter-spacing: 0.5px; }
.pd-tryon-d {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.7;
  color: rgba(74, 59, 44, 0.62);
}
.pd-tryon-btn {
  height: 42px;
  border: none;
  border-radius: 21px;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #C0392B, #E0664F);
  box-shadow: 0 4px 12px rgba(192, 57, 43, 0.24);
  cursor: pointer;
}
.pd-tryon-btn:active { opacity: 0.86; }

/* 2D 试衣间：多视图拖拽旋转 */
.pd-t2d { display: flex; flex-direction: column; gap: 10px; }
.pd-t2d-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 4;
  border-radius: 14px;
  overflow: hidden;
  background: linear-gradient(160deg, #F7F2EC 0%, #EADFD2 100%);
  touch-action: pan-y;           /* 横向交给拖拽，纵向仍可滚页面 */
  user-select: none;
  -webkit-user-select: none;
  cursor: ew-resize;
}
.pd-t2d-img {
  position: absolute; inset: 0;
  background-position: center center;
  background-size: contain;   /* 4:3 竖幅整图完整显示，宁留边不裁切（裙摆必须完整） */
  background-repeat: no-repeat;
  transition: opacity 0.12s ease;
  z-index: 0;
}
.pd-t2d-ctrl {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 2px;
  margin-top: -2px;
}
.pd-t2d-angle {
  padding: 3px 10px;
  border-radius: 11px;
  font-size: 11px;
  line-height: 1.5;
  color: #6B5744;
  background: #F2E9DE;
  border: 1px solid rgba(160, 136, 110, 0.22);
  letter-spacing: 0.5px;
}
.pd-t2d-hint {
  position: absolute; left: 50%; bottom: 34px; z-index: 3;
  transform: translateX(-50%);
  padding: 5px 12px;
  border-radius: 13px;
  font-size: 11px;
  color: #fff;
  background: rgba(74, 59, 44, 0.46);
  white-space: nowrap;
  animation: pdT2dHint 2.4s ease-in-out infinite;
  pointer-events: none;
}
@keyframes pdT2dHint {
  0%, 100% { opacity: 0.62; }
  50% { opacity: 1; }
}
.pd-t2d-dots {
  display: flex; align-items: center; gap: 6px;
}
.pd-t2d-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: rgba(160, 136, 110, 0.32);
  transition: all 0.18s ease;
  cursor: pointer;
}
.pd-t2d-dot.on {
  width: 16px; border-radius: 3px;
  background: #8C7256;
}
.pd-t2d-note {
  font-size: 11px;
  line-height: 1.6;
  color: rgba(74, 59, 44, 0.5);
  text-align: center;
}

/* 行：配饰选择 / 评价入口 */
.pd-row {
  display: flex; align-items: center; gap: 8px;
  padding: 14px 2px;
  border-top: 1px solid #f4f4f4;
  font-size: 14px;
  color: #333;
}
.pd-row-label { flex: 1; font-weight: 600; }
.pd-row-note { font-size: 12px; color: #b6b6b6; }
.pd-row-value { font-size: 12px; color: #999; }
.pd-review-entry { cursor: pointer; }
.pd-review-entry:active { background: #fafafa; }
.pd-review-entry .arrow-r {
  width: 20px; height: 20px;
  display: flex; align-items: center; justify-content: center;
  color: #c9c9c9;
}
.pd-review-entry .arrow-r svg { width: 16px; height: 16px; }

/* ---------- 粉色框：商品实拍大图（68vh · 等高裁切不变形）---------- */
.pd-promo { background: #fff; padding-top: 0; margin-top: 18px; }
.pd-sec-head {
  display: flex; align-items: center; gap: 8px;
  padding: 0 16px 12px;
}
.pd-sec-bar { width: 3px; height: 16px; background: #C0392B; border-radius: 2px; }
.pd-sec-title { font-size: 16px; font-weight: 700; color: #1a1a1a; letter-spacing: 0.5px; }
.pd-promo-img {
  width: 100%;
  height: 68vh;
  min-height: 360px;
  background-color: #F5F1EC;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
}
.pd-promo-empty {
  width: 100%; height: 100%;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 8px;
  font-size: 13px;
  color: #b6ada2;
  background: linear-gradient(150deg, #F7F3EE, #EFE8DF);
}
.pd-promo-empty-ico { font-size: 40px; opacity: 0.6; }

/* 实拍标题：位于大图下方、四宫格上方，上下留白，不压图 */
.pd-sec-head-under { padding: 22px 16px 20px; }

/* ---------- 四宫格实拍详情（固定 4 张 1:1）---------- */
.pd-grid-wrap { background: #fff; padding: 0; }
.pd-grid4 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2px;
}
.pd-grid4-item {
  position: relative;
  aspect-ratio: 1 / 1;
  min-width: 0;
  background-color: #F5F1EC;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
}
.pd-grid4-item.empty {
  display: flex; align-items: center; justify-content: center;
  background: linear-gradient(150deg, #F7F3EE, #EFE8DF);
}
.pd-grid4-empty { font-size: 12px; color: #b6ada2; }

/* ===== 档案 / 官方点评 / 常见问答 / 相似商品（2026-11-07 · 对齐香水时代 F3-F5 帧）===== */
.pd-kicker {
  text-align: center;
  font-size: 11px;
  letter-spacing: 3px;
  color: #b3aca2;
  margin: 40px 0 6px;
}
.pd-h2 {
  text-align: center;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 3px;
  color: #2c2823;
  margin: 0 0 18px;
}

/* 参数表：白卡 + 细分割线，首行淡底高亮 */
.pd-profile { background: #f4f2ef; padding: 0 16px 8px; }
.pd-profile-card {
  background: #fff;
  border-radius: 12px;
  padding: 6px 14px;
  box-shadow: 0 6px 18px rgba(78, 98, 74, 0.07);
}
.pd-profile-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid #f1eeea;
}
.pd-profile-row:first-child {
  margin: 0 -14px;
  padding: 12px 14px;
  background: #f7f5f2;
  border-radius: 12px 12px 0 0;
}
.pd-profile-row:last-child { border-bottom: 0; }
.pd-profile-k { flex: 0 0 62px; font-size: 13px; color: #9c948a; }
.pd-profile-v { flex: 1; font-size: 13px; color: #37322c; line-height: 20px; }

/* 未央 2026-12-29 · 套餐化区块（套餐版本 / 寓意档案 / 海报 / 买家反馈 / 品牌理念 / 售后备注） */
.pd-pv-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px solid #f1eeea; }
.pd-pv-row:last-child { border-bottom: 0; }
.pd-pv-main { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.pd-pv-name { font-size: 14px; color: #37322c; font-weight: 500; }
.pd-pv-note { font-size: 12px; color: #9c948a; line-height: 18px; }
.pd-pv-price { flex: 0 0 auto; font-size: 15px; color: #b0703a; font-weight: 600; }
.pd-scene-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.pd-scene-tag { display: inline-block; padding: 2px 10px; border-radius: 999px; background: #f6efe6; color: #8a6a44; font-size: 12px; line-height: 20px; }
.pd-arc-items { margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }
.pd-arc-item { display: flex; align-items: flex-start; gap: 12px; background: #fff; border-radius: 12px; padding: 10px; box-shadow: 0 6px 18px rgba(78, 98, 74, 0.07); }
.pd-arc-img { flex: 0 0 72px; width: 72px; height: 72px; border-radius: 10px; background: #f1eeea center/cover no-repeat; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.pd-arc-ph { font-size: 12px; color: #c7bfb4; }
.pd-arc-text { flex: 1; min-width: 0; }
.pd-arc-name { font-size: 14px; color: #37322c; font-weight: 500; margin-bottom: 4px; }
.pd-arc-meaning { font-size: 12px; color: #8a8178; line-height: 19px; }
.pd-posters { padding: 8px 0 4px; }
.pd-poster { margin: 0 16px 14px; border-radius: 14px; overflow: hidden; background: #fff; box-shadow: 0 8px 24px rgba(78, 98, 74, 0.08); }
.pd-poster-img { width: 100%; aspect-ratio: 3 / 4; background: #f1eeea center/cover no-repeat; }
.pd-poster-lines { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 4px; }
.pd-poster-line { font-size: 13px; color: #6f665c; line-height: 20px; }
.pd-poster-line.l0 { font-size: 16px; color: #37322c; font-weight: 600; }
.pd-poster-line.l1 { font-size: 12px; color: #b0703a; letter-spacing: 1px; }
.pd-fb-card { margin: 0 16px; background: #fff; border-radius: 14px; padding: 14px; box-shadow: 0 6px 18px rgba(78, 98, 74, 0.07); }
.pd-fb-text { font-size: 13px; color: #4a443c; line-height: 22px; margin: 0 0 10px; white-space: pre-wrap; }
.pd-fb-imgs { display: flex; gap: 8px; flex-wrap: wrap; }
.pd-fb-img { width: 88px; height: 88px; border-radius: 10px; background: #f1eeea center/cover no-repeat; }
.pd-brand-idea { padding: 8px 16px 4px; }
.pd-brand-card { background: #faf7f2; border-radius: 14px; padding: 16px; margin-top: 8px; }
.pd-brand-idea-line { font-size: 15px; color: #8a6a44; line-height: 24px; margin: 0 0 10px; }
.pd-brand-text { font-size: 12.5px; color: #6f665c; line-height: 21px; margin: 0 0 8px; }
.pd-brand-text:last-child { margin-bottom: 0; }
.pd-aftersale { padding: 8px 16px 16px; }
.pd-aftersale-text { font-size: 13px; color: #6f665c; line-height: 22px; white-space: pre-wrap; background: #fff; border-radius: 12px; padding: 12px 14px; box-shadow: 0 6px 18px rgba(78, 98, 74, 0.07); }

/* 官方点评：左文右图 */
.pd-edit { background: #f4f2ef; padding: 0 0 8px; }
.pd-edit-body {
  display: flex;
  align-items: stretch;
  background: #fff;
  margin: 0 16px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 6px 18px rgba(78, 98, 74, 0.07);
}
.pd-edit-text { flex: 1 1 0; min-width: 0; padding: 18px 14px 14px; }
.pd-quote-mark {
  display: block;
  font-size: 34px;
  line-height: 18px;
  color: #ded8d0;
  margin-bottom: 8px;
}
.pd-edit-text p {
  margin: 0 0 14px;
  font-size: 13px;
  line-height: 22px;
  color: #4a443d;
  white-space: pre-wrap;
}
.pd-edit-sign {
  font-size: 10px;
  color: #b3aca2;
  text-align: right;
  letter-spacing: 0.5px;
}
.pd-edit-img {
  flex: 0 0 44%;
  background-color: #efece7;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
}

/* 常见问答 */
.pd-faq { background: #f4f2ef; padding: 0 16px 12px; }
.pd-faq-item { margin-bottom: 18px; }
.pd-faq-q {
  display: flex; gap: 6px;
  font-size: 14px; font-weight: 600; color: #2c2823;
  line-height: 22px; margin-bottom: 6px;
}
.pd-faq-a {
  display: flex; gap: 6px;
  font-size: 13px; color: #6b645c; line-height: 21px;
}
.pd-faq-badge { flex: 0 0 auto; color: #a8a096; font-weight: 600; }

/* 相似商品：双列卡片 */
.pd-similar { background: #f4f2ef; padding: 0 16px 20px; }
.pd-similar .pd-sec-head { padding: 16px 0 12px; }
.pd-similar-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.pd-similar-card {
  background: #fff;
  border-radius: 12px;
  padding: 10px;
  box-shadow: 0 6px 18px rgba(78, 98, 74, 0.06);
}
.pd-similar-img {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 8px;
  background: #f2efea center/cover no-repeat;
  margin-bottom: 8px;
}
.pd-similar-img { display: flex; align-items: center; justify-content: center; }
.pd-similar-ph { font-size: 11px; color: #bcb3a8; }
.pd-similar-name {
  font-size: 12px; color: #3a352f; line-height: 18px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.pd-similar-price { font-size: 12px; color: #9c948a; margin-top: 4px; }

</style>
