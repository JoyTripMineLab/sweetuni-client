<!-- 好物发布页（沐燊 7/12 20:20 设计稿 v1） -->
<!-- 普通用户模式完整链路：9图分区上传 + 标题 + 内容 + AI助手 + 类目 + 标签 + 同步 + 发布 -->
<template>
  <!-- P2-4-A (沐燊 21:58 拍板) · 参照 ProductDetail.vue 结构:
       page-wrapper 根 + scroll-body 内滚 + errorCaptured 错误兜底 -->
  <div class="page-wrapper">
    <!-- 错误兜底:子组件 throw 时显示 fallback UI,不白屏 -->
    <div v-if="pageError" class="gi-page-error">
      <div class="gi-page-error-icon">⚠️</div>
      <div class="gi-page-error-title">{{ pageErrorTitle }}</div>
      <div class="gi-page-error-msg">{{ pageError }}</div>
      <button class="gi-page-error-btn" @click="reloadPage">重新加载</button>
    </div>
    <!-- 正常页面主体(滚动容器,仿 ProductDetail scroll-body) -->
    <div v-else class="scroll-body">
    <!-- 未登录提示条 · 沐燊 2026-09-23 方案 A+C -->
    <div v-if="!isLoggedIn" class="gi-auth-bar" @click="goLogin">
      <span class="gi-auth-icon">🔒</span>
      <span class="gi-auth-text">未登录请先登录</span>
      <span class="gi-auth-action">去登录 ›</span>
    </div>

    <!-- 顶部导航 -->
    <div class="gi-top-nav">
      <div class="gi-nav-back" @click="safeBack(router)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </div>
      <div class="gi-nav-title">好物发布</div>
      <div class="gi-nav-action gi-nav-action--ai" :class="{ disabled: aiTaskState === 'running' }" @click="onAICopy">
        {{ aiTaskState === 'running' ? '⏳ 生成中…' : aiTaskState === 'done' ? '✅ 重新生成' : aiTaskState === 'failed' ? '❌ 重试' : '✨ AI' }}
      </div>
      <div class="gi-nav-action" @click="onSaveDraft">草稿箱</div>
    </div>

    <!-- 9图分区上传（沐燊 7/12 23:50 按文档严格比例 -->
    <!-- 1-2 主视觉 3:4 / 3-6 多角度 1:1 / 7-9 细节双模板 / 图10 独立竖向长条） -->
    <div class="gi-step-title">① 轮播图 · 实拍图（图 1-9 决定详情页轮播与实拍）</div>
    <div class="gi-upload-area">
      <!-- 沐燊 7/13 01:51 一次上传按钮：多选 9-10 张，智能分配到 9 槽位 -->
      <button class="gi-batch-upload" @click="onBatchUpload">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <span>一次上传（参考闲鱼体验，选 9-10 张智能分配）</span>
      </button>
      <!-- P2-4-3b: 9 图上传子组件替换 + 关闭外层 gi-upload-area -->
      <ImageUploadZone
        :images="images"
        :upload-zones="uploadZones"
        :detail-template="detailTemplate"
        :offsets="offsets"
        :watermark-enabled="watermarkEnabled"
        @remove-image="onRemoveImage"
        @offset-update="onOffsetUpdate"
        @slot-click="onSlotClick"
        @preview="openPreview"
        @template-toggle="toggleDetailTemplate"
        @watermark-toggle="watermarkEnabled = $event"
      />
      </div><!-- 关闭 line 28 gi-upload-area -->

      <!-- 未央 2026-11-04 · 修 P1 回归: 恢复 10/12 P2-4-3b 拆 ImageUploadZone 时误删的表单区
           (标题/正文/类目/标签/内容类型/商品字段)
           来源: git 69ecdf3^ (拆子组件前的最后一版), 逐字取回, 未改任何逻辑。
           影响: 没有这些输入框, 发布页既不能手填标题正文, 也切不了类目/内容类型。 -->
    <!-- 2026-12-17 沐燊：商品发布/测评故事分享类旧类型暂时不做，本页统一走 v1 好物发布链路 -->

    <div class="gi-step-title">② 标题 · 价格</div>

    <!-- 标题输入 -->
    <div class="gi-section">
      <label class="gi-label">
        <span class="gi-required">*</span>标题
        <span class="gi-count">{{ form.title.length }}/40</span>
      </label>
      <input
        v-model="form.title"
        class="gi-input"
        placeholder="一句话描述你的好物..."
        maxlength="40"
      />
    </div>

    <!-- 商品专属字段(未央 2026-10-03 · 仅 publishType==='product' 时显示) -->
    <template v-if="form.publishType === 'product'">
      <div class="gi-section">
        <label class="gi-label"><span class="gi-required">*</span>价格(元)</label>
        <input v-model.number="form.price" class="gi-input" type="number" placeholder="套餐价格" />
        <!-- 未央 2026-10-08 · P1-3 AI 智能定价建议 -->
        <div v-if="pricingSuggest" class="gi-pricing-suggest">
          <div class="gi-pricing-line">
            <span class="gi-pricing-icon">💡</span>
            <span class="gi-pricing-label">AI 智能定价建议:</span>
            <span class="gi-pricing-range">{{ pricingSuggest.range_label }}</span>
            <span class="gi-pricing-basis">（{{ pricingSuggest.category_name }} · {{ pricingSuggest.style_label }} · {{ pricingSuggest.city_label }}）</span>
          </div>
          <button type="button" class="gi-pricing-adopt" @click="form.price = pricingSuggest.mid">
            采纳 ¥{{ pricingSuggest.mid.toLocaleString() }}
          </button>
        </div>
        <div v-else-if="pricingLoading" class="gi-pricing-loading">AI 定价计算中...</div>
      </div>
      <div class="gi-section">
        <label class="gi-label">英文副标题 <span class="gi-hint">· 选填</span></label>
        <input v-model="form.titleEn" class="gi-input" placeholder="如:Sweet Alliance Classic Selection" maxlength="120" />
      </div>
    </template>

    <!-- 类目选择（6选1） -->
    <div class="gi-section">
      <label class="gi-label">
        <span class="gi-required">*</span>类目
      </label>
      <div class="gi-category-row">
        <button
          v-for="cat in categories"
          :key="cat.code"
          class="gi-cat-btn"
          :class="{ active: form.category === cat.code }"
          @click="form.category = cat.code"
        >
          {{ cat.emoji }} {{ cat.name }}
        </button>
      </div>
    </div>

    <!-- 话题标签 · P2-4-3a: 拆为 TagInput 子组件 -->
    <div class="gi-section">
      <label class="gi-label">话题标签</label>
      <TagInput
        :tags="form.tags"
        :suggestions="tagSuggestions"
        @add="onAddTagHandler"
        @remove="onRemoveTagHandler"
      />
    </div>

    <!-- 正文编辑器 -->
    <div class="gi-section">
      <label class="gi-label">
        正文
        <span class="gi-count">{{ form.content.length }}/700</span>
      </label>
      <textarea
        v-model="form.content"
        class="gi-textarea"
        placeholder="详细说说你的好物心得..."
        maxlength="700"
        rows="6"
      ></textarea>
      <div class="gi-textarea-tools">
        <button class="gi-tool-btn" @click="onInsertEmoji">😀 表情</button>
        <button class="gi-tool-btn" @click="onInsertTopic"># 话题</button>
        <button class="gi-tool-btn" @click="onInsertImage">🖼️ 图片</button>
      </div>
    </div>


    <div class="gi-step-title">③ 套餐版本（多规格，各自带价，仅展示）</div>
    <div class="gi-section">
      <label class="gi-label">套餐版本 <span class="gi-hint">· 选填，最多 6 个</span></label>
      <div v-if="packageVersions.length" class="gi-item-list">
        <div v-for="(v, i) in packageVersions" :key="'pv' + i" class="gi-item">
          <div class="gi-item-head">
            <span class="gi-item-idx">版本 {{ i + 1 }}</span>
            <button type="button" class="gi-row-del" @click="removePackageVersion(i)">删除</button>
          </div>
          <div class="gi-item-row2">
            <input v-model="v.name" class="gi-input" maxlength="40" placeholder="版本名，如：基础款" />
            <input v-model.number="v.price" class="gi-input gi-item-price" type="number" placeholder="价格(元)" />
          </div>
          <input v-model="v.note" class="gi-input" maxlength="80" placeholder="一句说明，如：含手捧花 + 胸花 2 枚" />
        </div>
      </div>
      <button type="button" class="gi-row-add" :disabled="packageVersions.length >= 6" @click="addPackageVersion">+ 添加套餐版本</button>
    </div>

    <div class="gi-step-title">④ 搭配寓意档案（详情页核心区块）</div>
    <div class="gi-section">
      <label class="gi-label">品类归属</label>
      <input v-model="archive.categoryGroup" class="gi-input" maxlength="40" placeholder="如：手捧花套装 / 婚礼配饰套组 / 喜糖伴手礼礼盒 / 告白礼盒" />
      <div class="gi-field-gap"></div>
      <label class="gi-sub-label">适配场景（可多选）</label>
      <div class="gi-scene-row">
        <button
          v-for="sc in sceneOptions"
          :key="sc"
          type="button"
          class="gi-scene-btn"
          :class="{ active: selectedScenes.includes(sc) }"
          @click="toggleScene(sc)"
        >{{ sc }}</button>
      </div>
      <input v-model="archive.scenesText" class="gi-input" maxlength="80" placeholder="其他场景（选填，逗号分隔）" />
      <div class="gi-field-gap"></div>
      <label class="gi-sub-label">组成清单（单品名 + 寓意 + 配图）</label>
      <div v-if="archive.items.length" class="gi-item-list">
        <div v-for="(it, i) in archive.items" :key="'ai' + i" class="gi-item">
          <div class="gi-item-head">
            <span class="gi-item-idx">单品 {{ i + 1 }}</span>
            <button type="button" class="gi-row-del" @click="removeArchiveItem(i)">删除</button>
          </div>
          <input v-model="it.name" class="gi-input" maxlength="40" placeholder="单品名，如：香槟玫瑰手捧花" />
          <textarea v-model="it.meaning" class="gi-textarea" rows="2" maxlength="200" placeholder="寓意，如：热烈而长久的爱，愿余生都如初见"></textarea>
          <div class="gi-item-imgrow">
            <div class="gi-item-thumb" :style="it.image ? { backgroundImage: 'url(' + it.image + ')' } : {}">
              <span v-if="!it.image">配图</span>
            </div>
            <button type="button" class="gi-row-add" @click="pickArchiveImage(i)">{{ it.image ? '更换配图' : '上传配图' }}</button>
            <button v-if="it.image" type="button" class="gi-row-del" @click="it.image = ''">移除配图</button>
          </div>
        </div>
      </div>
      <button type="button" class="gi-row-add" :disabled="archive.items.length >= 12" @click="addArchiveItem">+ 添加单品</button>
    </div>

    <div class="gi-step-title">⑤ 海报（最多 2 张 · 每张固定 4 行文案）</div>
    <div class="gi-section">
      <div v-if="posters.length" class="gi-item-list">
        <div v-for="(po, i) in posters" :key="'ps' + i" class="gi-item">
          <div class="gi-item-head">
            <span class="gi-item-idx">海报 {{ i + 1 }}</span>
            <button type="button" class="gi-row-del" @click="removePoster(i)">删除</button>
          </div>
          <div class="gi-item-imgrow">
            <div class="gi-item-thumb gi-item-thumb--poster" :style="po.url ? { backgroundImage: 'url(' + po.url + ')' } : {}">
              <span v-if="!po.url">海报图</span>
            </div>
            <button type="button" class="gi-row-add" @click="pickPosterImage(i)">{{ po.url ? '更换海报' : '上传海报' }}</button>
            <button v-if="po.url" type="button" class="gi-row-del" @click="po.url = ''">移除</button>
          </div>
          <input
            v-for="(ln, li) in po.lines"
            :key="'pl' + li"
            v-model="po.lines[li]"
            class="gi-input"
            maxlength="60"
            :placeholder="posterLineHints[li]"
          />
        </div>
      </div>
      <button type="button" class="gi-row-add" :disabled="posters.length >= 2" @click="addPoster">+ 添加海报</button>
    </div>

    <div class="gi-step-title">⑥ 实拍图（见上方图片区 图 4-9）</div>
    <div class="gi-section">
      <p class="gi-hint-text">详情页「商品实拍」大图取图 4，四宫格细节取图 5-8，不用在这里另外填。</p>
    </div>

    <div class="gi-step-title">⑦ 故事点评（文字 + 图 10 配图）</div>
    <!-- P2-4 修复 · 图10 独立竖向长条区块(沐燊 7/13 00:51)
           右侧窄竖条 35% + 故事点评 textarea + 第 10 张图 -->
      <div class="gi-zone gi-zone--solo">
        <div class="gi-zone-solo-label">
          <span class="gi-zone-dot z4"></span>
          <h5>故事点评</h5>
          <p>竖向长条 · 不裁切</p>
        </div>
        <div class="gi-solo-row">
          <div class="gi-solo-text">
            <div class="gi-solo-title">图10 · 故事点评配图</div>
            <textarea
              v-model="reviewText"
              class="gi-solo-textarea"
              placeholder="故事点评：这款套餐的设计想法、适合谁、为什么值得选…"
              maxlength="200"
              rows="4"
            ></textarea>
            <div class="gi-solo-meta">
              <span>{{ reviewText.length }}/200</span>
              <span> · 推荐 150×544px</span>
            </div>
          </div>
          <div class="gi-slot gi-slot--solo" :class="{ filled: !!images[9] }" @click="onSlotClick(9)">
            <span class="gi-slot-num">10</span>
            <span class="gi-slot-type t-solo">点评</span>
            <DraggableImage
              v-if="images[9]"
              :src="images[9]"
              container-height="220px"
              :initial-x="offsets[9]?.x || 0"
              :initial-y="offsets[9]?.y || 0"
              :draggable="true"
              @update="onOffsetUpdate(9, $event)"
            />
            <div v-else class="gi-slot-placeholder gi-slot-placeholder--solo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="0"/>
                <line x1="12" y1="9" x2="12" y2="15"/>
                <line x1="9" y1="12" x2="15" y2="12"/>
              </svg>
              <span class="gi-slot-label">点上传</span>
            </div>
            <span v-if="images[9]" class="gi-slot-remove" @click.stop="onRemoveImage(9)">×</span>
          </div>
        </div>
      </div>

    <div class="gi-step-title">⑧ 买家反馈 / ⑨ 配套推荐 / ⑩ 品牌理念 / ⑪ 售后备注</div>
    <div class="gi-section">
      <label class="gi-label">买家反馈 <span class="gi-hint">· 选填，商家手填（暂不做下单评价）</span></label>
      <textarea v-model="feedbackText" class="gi-textarea" rows="3" maxlength="600" placeholder="如：新娘反馈花材很新鲜，仪式结束后捧花还挺立；包装很稳妥"></textarea>
    </div>
    <div class="gi-section">
      <label class="gi-label">配套推荐 <span class="gi-hint">· 无需填写</span></label>
      <p class="gi-hint-text">发布后系统自动在同品类已发布好物里推荐最多 4 条，不用手填。</p>
    </div>
    <div class="gi-section">
      <label class="gi-label">品牌理念 <span class="gi-hint">· 选填一句</span></label>
      <input v-model="brandIdea" class="gi-input" maxlength="200" placeholder="如：以和为贵，以合为美" />
      <p class="gi-hint-text">详情页底部固定展示 520.baby 项目说明与「和合计划」，这里填的一句会显示在最上方。</p>
    </div>
    <div class="gi-section">
      <label class="gi-label">售后备注 <span class="gi-hint">· 选填</span></label>
      <textarea v-model="afterSale" class="gi-textarea" rows="3" maxlength="1000" placeholder="如：手工制作偶有色差；签收 7 天内非人为损坏可换"></textarea>
    </div>

    <div class="gi-step-title">其他设置（不改详情页顺序）</div>
      <div class="gi-section">
        <label class="gi-label">联系方式</label>
        <input v-model="form.contact" class="gi-input" placeholder="电话或微信" />
      </div>
      <div class="gi-section gi-toggle-row">
        <div class="gi-toggle-label">
          <span class="gi-toggle-icon">📱</span>
          <div>
            <div class="gi-toggle-title">同步到好物社区</div>
            <div class="gi-toggle-sub">商品内容同时分发到好物社区</div>
          </div>
        </div>
        <van-switch v-model="form.syncToFeed" size="20px" />
      </div>

      <!-- 常见问答（沐燊 2026-11-08 迭代确认 ①） -->
      <div class="gi-section">
        <label class="gi-label">常见问答 <span class="gi-faq-hint">· 选填，最多 8 条</span></label>
        <div v-if="faqs.length" class="gi-faq-list">
          <div v-for="(f, i) in faqs" :key="'faq' + i" class="gi-faq-item">
            <div class="gi-faq-head">
              <span>第 {{ i + 1 }} 问</span>
              <button type="button" class="gi-faq-del" @click="removeFaq(i)">删除</button>
            </div>
            <input v-model="f.q" class="gi-input" maxlength="120" placeholder="买家常问的问题，如：可以改尺码吗？" />
            <textarea v-model="f.a" class="gi-textarea gi-faq-a" rows="2" maxlength="800" placeholder="你的回答，如：可以，下单后联系客服报三围，7 天内免费修改。"></textarea>
          </div>
        </div>
        <button type="button" class="gi-faq-add" :disabled="faqs.length >= 8" @click="addFaq">
          + 添加一条问答{{ faqs.length >= 8 ? '（已达上限）' : '' }}
        </button>
      </div>

      <!-- 2D 试衣间素材（沐燊 2026-11-08 拍板：AI 自动生成 / 商家实拍上传，二选一） -->
      <div class="gi-section gi-tryon-section">
        <label class="gi-label">
          试衣间素材
          <span class="gi-tryon-hint">· 详情页 2D 试衣间用</span>
        </label>
        <div class="gi-tryon-modes">
          <button
            type="button"
            class="gi-tryon-mode"
            :class="{ active: form.tryonSource === 'ai' }"
            @click="form.tryonSource = 'ai'"
          >
            <span class="gi-tryon-mode-title">✨ AI 自动生成</span>
            <span class="gi-tryon-mode-sub">用商品主图生成 5 个角度，发布后后台异步出图，不用另外准备素材</span>
          </button>
          <button
            type="button"
            class="gi-tryon-mode"
            :class="{ active: form.tryonSource === 'upload' }"
            @click="form.tryonSource = 'upload'"
          >
            <span class="gi-tryon-mode-title">📷 上传多角度照片</span>
            <span class="gi-tryon-mode-sub">直接传实拍角度照，发布即生效，不消耗 AI 额度</span>
          </button>
        </div>

        <div v-if="form.tryonSource === 'upload'" class="gi-tryon-frames">
          <div
            v-for="slot in tryonSlots"
            :key="slot.angle"
            class="gi-tryon-slot"
            :class="{ filled: !!form.tryonFrames[slot.angle] }"
            @click="pickTryonFrame(slot.angle)"
          >
            <img v-if="form.tryonFrames[slot.angle]" :src="form.tryonFrames[slot.angle]" alt="" />
            <template v-else>
              <span class="gi-tryon-plus">+</span>
              <span class="gi-tryon-slot-label">{{ slot.label }}<em v-if="slot.angle === 0">必填</em></span>
            </template>
            <button
              v-if="form.tryonFrames[slot.angle]"
              type="button"
              class="gi-tryon-frame-del"
              @click.stop="clearTryonFrame(slot.angle)"
            >×</button>
          </div>
        </div>
        <p v-if="form.tryonSource === 'upload'" class="gi-tryon-tip">
          至少上传「正面」（试衣间以正面为基准帧），其余角度可选；建议同一位模特、同一光线、手机竖拍全身，裙摆要拍全。
        </p>
        <p v-else class="gi-tryon-tip">
          发布后由 AI 用商品第 1 张图生成 5 个角度（左/左侧45°/正面/右侧45°/右），约 1-2 分钟，可在商家后台看到进度。
        </p>
      </div>

      <input
        ref="tryonInputRef"
        type="file"
        accept="image/*"
        style="display: none"
        @change="onTryonFileChange"
      />

    <!-- 同步选项 -->
    <div class="gi-section gi-toggle-row">
      <div class="gi-toggle-label">
        <span class="gi-toggle-icon">📱</span>
        <div>
          <div class="gi-toggle-title">同步到微信公众号</div>
          <div class="gi-toggle-sub">绑定后自动推送好物到公众号</div>
        </div>
      </div>
      <van-switch v-model="form.syncWechat" size="20px" />
    </div>

    <!-- 沐燊 7/13 01:51 隐藏的真实 file input - 始终在 DOM，Puppeteer 可调用 -->
    <!-- 沐燊 7/13 01:51 单张模式（点空槽位） -->
    <input
      ref="fileInputRef"
      type="file"
      accept="image/*"
      style="display: none"
      @change="onFileInputChange"
    />
    <!-- 沐燊 7/13 01:51 多张模式（点「一次上传」） -->
    <input
      ref="fileInputMultiRef"
      type="file"
      accept="image/*"
      multiple
      style="display: none"
      @change="onFileInputMultiChange"
    />
    <!-- 未央 2026-12-29 · 单品配图 / 海报图 单张上传 -->
    <input ref="archiveImgInputRef" type="file" accept="image/*" style="display: none" @change="onArchiveImgChange" />
    <input ref="posterImgInputRef" type="file" accept="image/*" style="display: none" @change="onPosterImgChange" />

    <!-- 底部发布栏 -->
    <div class="gi-bottom-bar">
      <button class="gi-bar-btn gi-bar-draft" @click="onSaveDraft">草稿</button>
      <span v-if="autoSaveState.indicator" class="gi-auto-save-indicator">{{ autoSaveState.indicator }}</span>
      <button class="gi-bar-btn gi-bar-preview" @click="onPreview">预览</button>
      <button
        class="gi-bar-btn gi-bar-publish"
        :disabled="isPublishing"
        :aria-busy="isPublishing ? 'true' : 'false'"
        @click="onPublish"
      >{{ isPublishing ? '发布中…' : '发布' }}</button>
    </div>

    <!-- P2-4-3c: AI 智能助手面板子组件替换 -->
    <AiAssistPanel
      :messages="aiMessages"
      :expanded="aiPanelExpanded"
      :task-state="aiTaskState"
      :input-text="aiInput"
      :show-confirm="showAIConfirm"
      :confirm-shown="aiConfirmShown"
      @toggle="aiPanelExpanded = !aiPanelExpanded"
      @send="onAiSend"
      @quick-suggest="onAiQuickSuggest"
      @update:inputText="aiInput = $event"
      @confirm-generate="onAIConfirmGenerate"
      @confirm-skip="onAIConfirmSkip"
      @close-confirm="showAIConfirm = false"
    />


    <!-- 未央 2026-10-04 · AI 确认弹窗(沐燊 07:33 拍板) -->
    <transition name="gi-fade">
      <div v-if="showAIConfirm" class="gi-ai-confirm-overlay" @click.self="showAIConfirm = false">
        <div class="gi-ai-confirm-card">
          <div class="gi-ai-confirm-icon">🤖</div>
          <div class="gi-ai-confirm-title">图片已全部加载完成</div>
          <div class="gi-ai-confirm-desc">是否使用 AI 一键生成标题、正文、联盟点评、话题标签?</div>
          <div class="gi-ai-confirm-actions">
            <button class="gi-ai-confirm-btn primary" @click="onAIConfirmGenerate">✨ 确认上传并 AI 生成文案</button>
            <button class="gi-ai-confirm-btn secondary" @click="onAIConfirmSkip">跳过 AI 直接发布</button>
          </div>
        </div>
      </div>
    </transition>

    <!-- G3+G4 2026-11-27：成功不再走全屏动画+固定 1.5s，改为 toast + 立即返回 -->

    <!-- 沐燊 7/13 01:42 全屏图片预览 Modal -->
    <transition name="gi-fade">
      <div v-if="previewIdx >= 0" class="gi-preview-modal" @click.self="closePreview">
        <button class="gi-preview-close" aria-label="关闭预览" @click="closePreview">×</button>
        <div class="gi-preview-counter">{{ previewIdx + 1 }} / 10</div>
        <div class="gi-preview-stage" @click="onPreviewStageClick">
          <img v-if="images[previewIdx]" :src="images[previewIdx]" class="gi-preview-img" alt="商品图片预览" />
        </div>
        <div class="gi-preview-thumbs">
          <div
            v-for="(img, i) in filledIndexes"
            :key="i"
            class="gi-preview-thumb"
            :class="{ active: previewIdx === img.idx }"
            @click="previewIdx = img.idx"
          >
            <img :src="img.src" alt="商品图片" />
          </div>
        </div>
        <div class="gi-preview-hint">点击左侧 ‹ 右侧 › · 点空白关闭</div>
      </div>
    </transition>
    </div><!-- /scroll-body -->
  </div><!-- /page-wrapper -->
</template>

<script setup>
import { ref, reactive, computed, nextTick, watch } from 'vue'  // 沐燊 7/13 01:12 加 computed 用于模板 label
import { useRouter, useRoute } from 'vue-router'
import { showToast, closeToast, showLoadingToast } from 'vant'
import { safeBack, safeJsonSet, safeJsonParse } from '../utils/safeStorage'
import { processImageFile, pickFiles, pickMultipleFilesCompat, summarizeImages, cropToAspect, getSlotAspect } from '../utils/imageUploader'
import { toOssUrl } from '../utils/ossUpload'
import { onMounted, onUnmounted } from 'vue'  // 未央 2026-10-13 · 修复 Kimi K3 时代遗留:onUnmounted 未 import
import DraggableImage from '../components/DraggableImage.vue'  // 沐燊 7/12 23:50 拖拽图片
import { goodItemsApi, publishApi, pricingApi, productImagesApi, productCopyApi } from '../api'
import { getPublishOptions } from '../utils/publishHandler'  // 未央 2026-10-08 · P1-3 AI 智能定价
import TagInput from '../components/PublishSubs/TagInput.vue'  // 未央 2026-10-12 · P2-4-3a: 标签输入子组件
import ImageUploadZone from '../components/PublishSubs/ImageUploadZone.vue'  // 未央 2026-10-12 · P2-4-3b: 9 图上传子组件
import AiAssistPanel from '../components/PublishSubs/AiAssistPanel.vue'  // 未央 2026-10-12 · P2-4-3c: AI 辅助子组件

const router = useRouter()
const route = useRoute()

// 未央 2026-10-08 · P2-4-1: CSS 拆出到独立 .scss 文件(从内联 style 抽出)
import './styles/GoodItemPublish.css'  // 未央 2026-10-08 · P2-4-1: CSS 拆出(无 SCSS 特性用 .css)

// ============================================================
// 2026-09-23 · 登录前置(修 401 卡点)
// 路由守卫已拦截未登录用户进入本页;此处 isLoggedIn 用于顶部提示条
// 操作级二次校验(token 可能过期) → 跳 /login 并暂存回跳地址
// ============================================================
const isLoggedIn = ref(!!localStorage.getItem('user_token'))
function hasToken() {
  return !!localStorage.getItem('user_token')
}
function requireLogin() {
  if (hasToken()) {
    isLoggedIn.value = true
    return true
  }
  isLoggedIn.value = false
  showToast('请先登录')
  localStorage.setItem('redirect_after_login', route.fullPath)
  setTimeout(() => router.push('/login'), 500)
  return false
}
function goLogin() {
  localStorage.setItem('redirect_after_login', route.fullPath)
  router.push('/login')
}

// 9 图分区 + 图10 独立（沐燊 7/12 23:50 商家增强严格比例）
// 主视觉 3:4 / 多角度 1:1 / 细节双模板 / 图10 竖向长条
const uploadZones = [
  { key: 'main', title: '产品主视觉', hint: '图1-2 竖图 3:4', dotClass: 'z1', slots: [1, 2], slotType: 't-main', slotLabel: '主图', gridClass: 'gi-zone-grid--main', slotClass: 'gi-slot--main' },
  { key: 'angle', title: '多角度实拍', hint: '图3-6 1:1', dotClass: 'z2', slots: [3, 4, 5, 6], slotType: 't-angle', slotLabel: '角度', gridClass: 'gi-zone-grid--angle', slotClass: 'gi-slot--angle' },
  { key: 'detail', title: '细节特写', hint: '图7-9', dotClass: 'z3', slots: [7, 8, 9], slotType: 't-detail', slotLabel: '细节', gridClass: 'gi-zone-grid--detail', slotClass: 'gi-slot--detail' }
]

const images = reactive([null, null, null, null, null, null, null, null, null, null])

// 偏移状态（拖拽编辑器核心 state）
const offsets = reactive({})
function onOffsetUpdate(idx, { x, y }) {
  offsets[idx] = { x, y }
}

// 沐燊 7/13 01:22 细节区模板：只保留 2 个（横版 banner / 图文交替），移除 1:1 方块
const detailTemplate = ref(1)
const detailTemplateLabels = {
  1: '横版 banner',
  3: '图文交替'
}
const detailTemplateLabel = computed(() => detailTemplateLabels[detailTemplate.value])
function toggleDetailTemplate() {
  detailTemplate.value = detailTemplate.value === 1 ? 3 : 1
}

// 类目
// 未央 2026-10-03 · 沐燊拍板: 发布页类目直接采用 11 个真实业态分类(跟甜蜜集市对齐)
const categories = [
  { code: 'photo',     name: '影楼',   emoji: '📷' },
  { code: 'hotel',     name: '酒店',   emoji: '🏨' },
  { code: 'flower',    name: '花店',   emoji: '🌹' },
  { code: 'master',    name: '司仪',   emoji: '🎤' },
  { code: 'wedding',   name: '礼服',   emoji: '👗' },
  { code: 'gifts',     name: '喜品',   emoji: '🍬' },
  { code: 'jewelry',   name: '珠宝',   emoji: '💍' },
  { code: 'furniture', name: '婚房布景', emoji: '🏠' },
  { code: 'honeymoon', name: '蜜月旅行', emoji: '🏝️' },
  { code: 'travel',    name: '踏青',   emoji: '🌸' },
  { code: 'companion', name: '伴手礼', emoji: '🎁' },
]

// 表单
// P2-4X Phase 3 · 未央 2026-10-14 · 加 3 字段(基础版 · 沐燊香水时代 brand info)
// 常见问答（沐燊 2026-11-08 迭代确认 ①）
const faqs = ref([])
const addFaq = () => { if (faqs.value.length < 8) faqs.value.push({ q: '', a: '' }) }
const removeFaq = (i) => { faqs.value.splice(i, 1) }

// ============================================================
// 未央 2026-12-29 · 套餐化改版（发布表单顺序 = 详情页从上到下顺序）
// ③ 套餐版本 / ④ 搭配寓意档案 / ⑤ 海报 / ⑨ 品牌理念 / ⑩ 售后备注
// ============================================================
const packageVersions = ref([])   // [{ name, price, note }]
const addPackageVersion = () => { if (packageVersions.value.length < 6) packageVersions.value.push({ name: '', price: null, note: '' }) }
const removePackageVersion = (i) => { packageVersions.value.splice(i, 1) }

const sceneOptions = ['告白', '求婚', '婚礼', '订婚', '回门', '纪念日', '伴手礼', '节庆']
const archive = reactive({ categoryGroup: '', scenesText: '', items: [] })  // items: [{ name, meaning, image }]
const selectedScenes = computed(() => {
  const picked = sceneOptions.filter((s) => (archive.scenesText || '').includes(s))
  return picked
})
function toggleScene(s) {
  const cur = (archive.scenesText || '').split(/[,，、\s]+/).filter(Boolean)
  const i = cur.indexOf(s)
  if (i >= 0) cur.splice(i, 1); else cur.push(s)
  archive.scenesText = cur.join('、')
}
function archiveScenes() {
  return (archive.scenesText || '').split(/[,，、]/).map((x) => x.trim()).filter(Boolean).slice(0, 8)
}
const addArchiveItem = () => { if (archive.items.length < 12) archive.items.push({ name: '', meaning: '', image: '' }) }
const removeArchiveItem = (i) => { archive.items.splice(i, 1) }

const posterLineHints = ['第 1 行：主标题', '第 2 行：英文副标题', '第 3 行：一句短句', '第 4 行：一句短句']
const posters = ref([])   // [{ url, lines: ['','','',''] }]
const addPoster = () => { if (posters.value.length < 2) posters.value.push({ url: '', lines: ['', '', '', ''] }) }
const removePoster = (i) => { posters.value.splice(i, 1) }

const brandIdea = ref('')
const afterSale = ref('')
const feedbackText = ref('')   // 买家反馈（商家手填，预留位置）

// 单品配图 / 海报图：复用 OSS 直传（toOssUrl），失败降级本地 dataURL
const archiveImgInputRef = ref(null)
const posterImgInputRef = ref(null)
let pendingArchiveIdx = -1
let pendingPosterIdx = -1
function pickArchiveImage(i) {
  pendingArchiveIdx = i
  if (archiveImgInputRef.value) { archiveImgInputRef.value.value = ''; archiveImgInputRef.value.click() }
}
function pickPosterImage(i) {
  pendingPosterIdx = i
  if (posterImgInputRef.value) { posterImgInputRef.value.value = ''; posterImgInputRef.value.click() }
}
async function onArchiveImgChange(e) {
  const f = e.target.files && e.target.files[0]
  if (!f || pendingArchiveIdx < 0) return
  try {
    const r = await processImageFile(f)
    const url = await toOssUrl(r.dataUrl).catch(() => r.dataUrl)
    if (archive.items[pendingArchiveIdx]) archive.items[pendingArchiveIdx].image = url
  } catch (err) { showToast('配图处理失败') }
  pendingArchiveIdx = -1
}
async function onPosterImgChange(e) {
  const f = e.target.files && e.target.files[0]
  if (!f || pendingPosterIdx < 0) return
  try {
    const r = await processImageFile(f)
    const url = await toOssUrl(r.dataUrl).catch(() => r.dataUrl)
    if (posters.value[pendingPosterIdx]) posters.value[pendingPosterIdx].url = url
  } catch (err) { showToast('海报处理失败') }
  pendingPosterIdx = -1
}
// 汇总成 content 片段（发布 / 预览 / 本地草稿共用）
function buildPackageContent() {
  return {
    package_versions: packageVersions.value
      .filter((v) => String(v.name || '').trim() || (v.price !== '' && v.price != null))
      .map((v) => ({ name: String(v.name || '').trim(), price: v.price === '' || v.price == null ? '' : Number(v.price), note: String(v.note || '').trim() })),
    profile: {
      category_group: String(archive.categoryGroup || '').trim(),
      scenes: archiveScenes(),
      items: archive.items
        .filter((it) => String(it.name || '').trim() || String(it.meaning || '').trim() || it.image)
        .map((it) => ({ name: String(it.name || '').trim(), meaning: String(it.meaning || '').trim(), image: it.image || '' })),
    },
    posters: posters.value
      .filter((po) => po.url)
      .map((po) => ({ url: po.url, lines: (po.lines || []).slice(0, 4).map((x) => String(x || '').trim()) })),
    brand_idea: String(brandIdea.value || '').trim(),
    after_sale: String(afterSale.value || '').trim(),
  }
}

const form = reactive({
  publishType: 'product',    // v1 统一链路：固定商品字段，不再区分旧类型
  title: '',
  content: '',
  category: 'wedding',
  tags: [],
  syncWechat: false,
  // 商品类专属字段
  price: null,
  duration: '',
  package_includes: '',
  contact: '',
  syncToFeed: true,           // 商品是否同步到好物社区
  // 商品详情页主标题下方英文副标题(2026-11-07 改版)
  titleEn: '',
  // 2D 试衣间素材（沐燊 2026-11-08 拍板：AI 生成 / 实拍上传二选一）
  tryonSource: 'ai',          // 'ai' | 'upload'
  tryonFrames: {},            // { [angle]: dataUrl }
  // 香水时代品牌信息(沐燊 P2-4X 22:35 拍板)
  brand: '',                  // 品牌名,如 '甜蜜联盟' / '资生堂'
  designer: '',               // 设计师,如 'Caroline Sabas'
  tone: '',                   // 调性,如 '芳香柑橘调 · 中性香'
})

// 沐燊 7/13 01:28 4 类图片关联文本编辑状态
// 主视觉 1-2:标题+slogan(各一张独立)
// 联盟点评(图 10):点评文字
// 细节特写(图 7-9):细节描述(仅模板 3)
// 多角度实拍(图 3-6):520.baby 水印选项
const heroTexts = reactive({ 0: { title: '', slogan: '' }, 1: { title: '', slogan: '' } })
const reviewText = ref('')           // 图10 联盟点评
const detailTexts = reactive({ 6: '', 7: '', 8: '' })  // 图7-9 细节描述
const watermarkEnabled = ref(true)   // 多角度实拍水印开关
// P2-4X Phase 3 · 香水时代品牌信息折叠开关(默认展开,有数据时显示)
const showBrandInfo = ref(true)

// ============================================================
// 2D 试衣间素材（沐燊 2026-11-08 拍板：AI 生成 / 实拍上传二选一）
// 角度与后端 services/tryon.js 的 TRYON_ANGLES 严格一致，顺序按角度升序
// ============================================================
const tryonSlots = [
  { angle: -90, label: '左侧面' },
  { angle: -45, label: '左侧 45°' },
  { angle: 0, label: '正面' },
  { angle: 45, label: '右侧 45°' },
  { angle: 90, label: '右侧面' },
]
const tryonInputRef = ref(null)
const pendingTryonAngle = ref(null)

function pickTryonFrame(angle) {
  pendingTryonAngle.value = angle
  if (tryonInputRef.value) {
    tryonInputRef.value.value = ''
    tryonInputRef.value.click()
  }
}
function clearTryonFrame(angle) {
  delete form.tryonFrames[angle]
}
async function onTryonFileChange(e) {
  const file = e.target.files && e.target.files[0]
  e.target.value = ''
  const angle = pendingTryonAngle.value
  pendingTryonAngle.value = null
  if (!file || angle === null || angle === undefined) return
  if (!file.type.startsWith('image/')) { showToast('请选择图片文件'); return }
  if (file.size > 10 * 1024 * 1024) { showToast('图片不能超过 10MB'); return }
  showLoadingToast({ message: '处理中…', duration: 0, forbidClick: true })
  try {
    const r = await processImageFile(file)
    // 未央 2026-12-29 · 试衣间照片走 OSS 签名直传（不再在表单里塞 dataUrl）
    try {
      form.tryonFrames[angle] = await toOssUrl(r.dataUrl)
    } catch (e) {
      console.warn('[tryon oss]', e && e.message)
      form.tryonFrames[angle] = r.dataUrl
      showToast('图片上传失败，已暂存本地')
    }
    closeToast()
  } catch (err) {
    console.error('[tryon upload]', err)
    closeToast()
    showToast('上传失败,请重试')
  }
}
/** 实拍路线未传正面时拦在提交前，别等服务端 400 */
function validateTryonFrames() {
  if (form.publishType !== 'product' || form.tryonSource !== 'upload') return true
  const hasAny = tryonSlots.some((s) => !!form.tryonFrames[s.angle])
  if (!hasAny) { showToast('请至少上传一张试衣间照片（含正面）'); return false }
  if (!form.tryonFrames[0]) { showToast('试衣间素材必须包含「正面」照片'); return false }
  return true
}

// 标签输入
// 未央 2026-10-03 · 沐燊拍板: 发布页标签建议对齐甜蜜集市 12 种风格(展示维度,不做强制绑定)
const tagSuggestions = ['中式婚礼', '西式婚礼', '户外草坪', '海岛婚礼', '复古民国', '森系清新', '韩系简约', '星空主题', '童话梦幻', '欧式宫廷', '新中式']

// P2-4-3a: TagInput 子组件的事件 handler
function onAddTagHandler(tag) {
  if (tag && !form.tags.includes(tag) && form.tags.length < 10) {
    form.tags.push(tag)
  }
}
function onRemoveTagHandler(idx) {
  form.tags.splice(idx, 1)
}

// AI 面板
const aiPanelExpanded = ref(true)
const aiMessages = ref([])
const aiInput = ref('')
// 未央 2026-10-03 · AI 任务状态锁: idle / running / done / failed
const aiTaskState = ref('idle')

// 未央 2026-10-04 · AI 触发逻辑调整(沐燊 07:33 拍板): 所有卡槽图片加载完成后,弹确认弹窗,用户手动选择是否启用 AI
const showAIConfirm = ref(false)   // AI 确认弹窗显示状态
const aiConfirmShown = ref(false)  // 本次会话是否已弹过确认(避免重复弹)

// 未央 2026-10-08 · P1-3 AI 智能定价(行业基准)
const pricingSuggest = ref(null)        // AI 定价建议结果
const pricingLoading = ref(false)       // 加载中
let pricingDebounceTimer = null         // 类目切换防抖
const aiChatRef = ref(null)

// ============================================================
// 2026-12-17 · v1 商品详情发布链路
//   上传图片 → /api/upload/product-images（服务端裁切）
//   AI 文案 → /api/ai/product-copy（只出标题/简介/标签，不含价格）
//   发布 → /api/good-items/detail-drafts → /api/good-items/:id/publish
// ============================================================
const serverImages = ref([])
let serverImagesSig = ''
const aiUncertain = ref([])
const v1Draft = reactive({ id: null, rev: 0 })

function dataUrlToBlob(dataUrl) {
  const parts = String(dataUrl || '').split(',')
  if (parts.length < 2) throw new Error('图片数据无效')
  const mime = (parts[0].match(/data:([^;]+)/) || [])[1] || 'image/jpeg'
  const bin = atob(parts[1])
  const arr = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
  return new Blob([arr], { type: mime })
}

function imageSetSig(list) {
  let s = ''
  for (const u of list) {
    const str = String(u)
    let h = 0
    for (let i = 0; i < str.length; i += 53) h = ((h << 5) - h + str.charCodeAt(i)) | 0
    s += str.length + ':' + Math.abs(h) + '|'
  }
  return s
}

async function ensureServerImages() {
  const list = images.filter(Boolean).slice(0, 9)
  if (!list.length) throw new Error('请先上传图片')
  const sig = imageSetSig(list)
  if (sig === serverImagesSig && serverImages.value.length === list.length) return serverImages.value
  const fd = new FormData()
  list.forEach((u, i) => fd.append('images', dataUrlToBlob(u), 'image-' + (i + 1) + '.jpg'))
  const res = await productImagesApi.upload(fd)
  const out = (res && res.data && res.data.images) || []
  if (!out.length) throw new Error('图片上传失败')
  serverImages.value = out.map((im, i) => ({ ...im, sort: i }))
  serverImagesSig = sig
  return serverImages.value
}

function applyProductCopy(d) {
  if (!d) return false
  if (d.title) form.title = String(d.title).replace(/^[#\s*]+|[#\s*]+$/g, '').slice(0, 40)
  if (d.content) {
    form.content = d.content
    lastAutoText.value = d.content
  }
  if (Array.isArray(d.tags) && d.tags.length) {
    const merged = [...form.tags]
    for (const t of d.tags) {
      const tag = String(t || '').replace(/^#+\s*/, '').trim()
      if (tag && !merged.includes(tag) && merged.length < 10) merged.push(tag)
    }
    form.tags = merged
  }
  aiUncertain.value = Array.isArray(d.uncertain) ? d.uncertain.filter(Boolean) : []
  return !!(d.title || d.content)
}

async function requestProductCopy(hint = '') {
  const server = await ensureServerImages()
  const urls = server.map((im) => im.orig_url).filter(Boolean)
  if (!urls.length) throw new Error('请先上传图片')
  const res = await productCopyApi.copy({ image_urls: urls, hint })
  return (res && res.data) || null
}

function scrollAiBottom() {
  nextTick(() => {
    if (aiChatRef.value) aiChatRef.value.scrollTop = aiChatRef.value.scrollHeight
  })
}

async function onAiSend() {
  const text = aiInput.value.trim()
  if (!text) return
  if (!requireLogin()) return
  aiMessages.value.push({ role: 'user', text })
  aiInput.value = ''
  scrollAiBottom()
  if (aiTaskState.value === 'running') {
    aiMessages.value.push({ role: 'bot', text: 'AI 正在生成，请稍等一下…' })
    scrollAiBottom()
    return
  }
  aiTaskState.value = 'running'
  aiMessages.value.push({ role: 'bot', text: '正在根据图片生成标题 / 简介 / 标签…' })
  const last = aiMessages.value.length - 1
  try {
    const d = await requestProductCopy(text)
    if (!applyProductCopy(d)) throw new Error('AI 没生成出来，换张图或补充描述试试')
    const note = aiUncertain.value.length ? ('\n发布前请确认：' + aiUncertain.value.join('；')) : ''
    aiMessages.value.splice(last, 1, { role: 'bot', text: '已更新标题 / 简介 / 标签 ✨\n「' + form.title + '」' + note })
    aiTaskState.value = 'done'
  } catch (e) {
    aiTaskState.value = 'failed'
    aiMessages.value.splice(last, 1, { role: 'bot', text: '生成失败：' + (e.message || '网络错误') })
  }
  scrollAiBottom()
}

async function onAiQuickSuggest() {
  const hasImg = images.filter(Boolean).length > 0
  if (!hasImg) {
    aiMessages.value.push({ role: 'bot', text: '请先上传图片,我才能帮你推荐标题 📸' })
    scrollAiBottom()
    return
  }
  if (!requireLogin()) return
  aiMessages.value.push({ role: 'bot', text: '正在根据图片推荐标题…' })
  scrollAiBottom()
  try {
    const d = await requestProductCopy('请优先给出标题')
    if (d && d.title) {
      const title = String(d.title).replace(/^[#\s*]+|[#\s*]+$/g, '').replace(/[，,。.、；;：:！!？?\s]+$/, '').slice(0, 30)
      form.title = title
      aiMessages.value.push({ role: 'bot', text: '推荐标题已回填 ✨\n「' + title + '」' })
    } else {
      aiMessages.value.push({ role: 'bot', text: 'AI 没生成出来,试试换张图' })
    }
  } catch (e) {
    aiMessages.value.push({ role: 'bot', text: '生成失败: ' + (e.message || '网络错误') })
  }
  scrollAiBottom()
}

// 图片槽位（沐燊 7/12 21:55 优先级 C：真实上传）
const fileInputRef = ref(null)
const pendingSlotIdx = ref(-1)

function onSlotClick(idx) {
  if (images[idx]) return // 已存在,点不动
  pendingSlotIdx.value = idx
  // 触发隐藏 file input
  fileInputRef.value?.click()
}

async function onFileInputChange(e) {
  const file = e.target.files?.[0]
  // 清空 value 允许同文件重选
  e.target.value = ''
  if (!file) return
  const idx = pendingSlotIdx.value
  pendingSlotIdx.value = -1
  if (idx < 0) return
  if (!file.type.startsWith('image/')) {
    showToast('请选择图片文件')
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    showToast('图片不能超过 10MB')
    return
  }
  showLoadingToast({ message: '处理中…', duration: 0, forbidClick: true })
  try {
    let r = await processImageFile(file)
    // 未央 2026-10-03 · 拍摄/选图后自动裁切适配槽位比例
    try {
      const aspect = getSlotAspect(idx + 1, detailTemplate.value)
      const cropped = await cropToAspect(r.dataUrl, aspect)
      r = { ...r, dataUrl: cropped.dataUrl, width: cropped.width, height: cropped.height }
    } catch (e) { console.warn('[cropToAspect] skip:', e.message) }
    images[idx] = r.dataUrl
    closeToast()
    if (r.compressed) {
      showToast(`已压缩 ${(r.originalSize / 1024 / 1024).toFixed(1)}MB → ${(r.size / 1024 / 1024).toFixed(1)}MB`)
    }
  } catch (err) {
    console.error('[Upload]', err)
    closeToast()
    showToast('上传失败,请重试')
  }
}

function onRemoveImage(idx) {
  images[idx] = null
}

// 未央 2026-10-08 · P1-4 相册批量选图浏览器兼容
// 普通浏览器(iOS Safari/安卓原生)不支持 multiple,改用 pickMultipleFilesCompat 自动降级
async function onBatchUpload() {
  try {
    const files = await pickMultipleFilesCompat({ maxCount: 10, accept: 'image/*' })
    if (files.length === 0) return
    // 复用 onFileInputMultiChange 的批量处理逻辑:直接调用同样的处理流程
    await processBatchFiles(files)
  } catch (err) {
    console.error('[batch upload]', err)
    showToast('选图失败,请重试')
  }
}

// 未央 2026-10-08 · P1-4 抽离批量处理逻辑供 onBatchUpload 和 input.onchange 共用
async function processBatchFiles(files) {
  if (!files || files.length === 0) return
  // 过滤
  const valid = files.filter(f => f.type.startsWith('image/') && f.size <= 10 * 1024 * 1024)
  if (valid.length === 0) {
    showToast('请选择图片文件(每张 ≤ 10MB)')
    return
  }
  if (files.length > 10) {
    showToast(`最多 10 张,已选择 ${files.length} 张,取前 10 张`)
  }
  const list = valid.slice(0, 10)

  // 沐燊 7/13 02:06 修复 toast 不消失 + 串行队列 + 进度
  showLoadingToast({
    message: `处理中 0/${list.length} 张…`,
    duration: 0,
    forbidClick: true,
  })
  try {
    // 串行处理(不并发),避免主线程冻结 + 内存峰值
    const results = []
    for (let i = 0; i < list.length; i++) {
      let r = await processImageFile(list[i])
      // 未央 2026-10-03 · 批量上传也自动裁切适配槽位比例
      try {
        const batchSlotIdx = i + 1  // 槽位 1-based
        const aspect = getSlotAspect(batchSlotIdx, detailTemplate.value)
        const cropped = await cropToAspect(r.dataUrl, aspect)
        r = { ...r, dataUrl: cropped.dataUrl, width: cropped.width, height: cropped.height }
      } catch (e) { console.warn('[cropToAspect batch] skip:', e.message) }
      results.push(r)
      // 更新进度 toast
      showLoadingToast({
        message: `处理中 ${i + 1}/${list.length} 张…`,
        duration: 0,
        forbidClick: true,
      })
      // 让出主线程,避免 UI 冻结
      await new Promise(resolve => setTimeout(resolve, 0))
    }
    // 沐燊 7/13 01:51 智能分配槽位
    // 9 张 → 前 2=主视觉 / 中间 4=多角度 / 后 3=细节 / 图 10 = 复用图 1
    // 10 张 → 上面 9 + 第 10 张 = 图 10
    results.forEach((r, i) => {
      if (i < 9) {
        images[i] = r.dataUrl
      } else if (i === 9) {
        images[9] = r.dataUrl
      }
    })
    // 如果只上传 9 张,图 10 复用图 1(主视觉第一张)
    if (list.length === 9 && images[0] && !images[9]) {
      images[9] = images[0]
    }
    // 沐燊 7/13 02:06 修复:Vant toast 正确关闭 API 是 closeToast()
    closeToast()
    showToast(`成功上传 ${list.length} 张`)
  } catch (err) {
    console.error('[BatchUpload]', err)
    closeToast()
    showToast('上传失败,请重试')
  }
}

// 未央 2026-10-08 · P1-4: input.onchange 路径委托给 processBatchFiles(共享同一份逻辑)
async function onFileInputMultiChange(e) {
  const files = Array.from(e.target.files || [])
  e.target.value = ''
  await processBatchFiles(files)
}

// 沐燊 7/13 01:42 全屏预览
const previewIdx = ref(-1)
function openPreview(idx) {
  previewIdx.value = idx
}
function closePreview() {
  previewIdx.value = -1
}
function onPreviewStageClick(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  const x = e.clientX - rect.left
  // 左侧 1/3 → 上一张；右侧 2/3 → 下一张
  if (x < rect.width / 3) {
    previewIdx.value = Math.max(0, previewIdx.value - 1)
  } else if (x > rect.width * 2 / 3) {
    previewIdx.value = Math.min(9, previewIdx.value + 1)
  }
}
const filledIndexes = computed(() => {
  const out = []
  images.forEach((src, idx) => {
    if (src) out.push({ idx, src })
  })
  return out
})

// 沐燊 2026-09-23: 当前草稿 ID(初次保存后赋值,后续保存走更新而非新建)
let currentDraftId = null

// 未央 2026-10-07 · 沐燊 23:48 拍板: 自动保存草稿(闲鱼方案核心 · 中途退出不怕丢)
const DRAFT_LOCAL_KEY = 'gi_publish_draft_local'  // localStorage key(只存 form 字段,不含 base64 图)
const autoSaveState = reactive({
  lastSavedAt: 0,        // 上次后端保存时间戳
  dirty: false,          // 表单有未保存变更
  indicator: '',         // UI 指示器文案
})
let autoSaveBackendTimer = null  // 30s 防抖定时器(后端)
let localStorageTimer = null     // 1s 防抖定时器(localStorage)

// AI 文案(沐燊 2026-09-23 17:04 · Coding Plan 包年 · 豆包 Seed-2.1-Pro)
// 2026-09-23 改造:
//   1. 手动 ✨ 保留
//   2. 新增闲鱼式自动文案:上传图片 + 选定类目后自动生成回填正文
//   3. 只发前 3 张图(vision 实测单图 ~33s,10 张必超时且没必要)
//   4. 未登录先弹登录框(修 401)
const AI_MAX_IMAGES = 3  // 未央 2026-10-08 · P1-5-C: 恢复多图识别(3 张打包),120s 超时内可控
async function runAICopy({ auto = false } = {}) {
  // 未央 2026-10-03 · AI 任务状态锁: running 时禁止重复提交
  if (aiTaskState.value === 'running') {
    if (!auto) showToast('AI 正在生成,请等待本次任务结束')
    return false
  }
  const hasImgs = images.filter(Boolean).length > 0
  if (!hasImgs) {
    if (!auto) showToast('请先上传图片')
    return false
  }
  aiTaskState.value = 'running'
  showLoadingToast({ message: 'AI 正在根据图片写文案…', forbidClick: true, duration: 0 })
  try {
    // 2026-12-17 · v1：走 /api/ai/product-copy，只产出标题/简介/标签（价格人工填）
    const d = await requestProductCopy(form.title || '')
    if (d && (d.content || d.title)) {
      applyProductCopy(d)
      aiTaskState.value = 'done'
      showToast(auto ? 'AI 已根据图片写好文案' : ('AI 文案已填入,可继续编辑' + (aiUncertain.value.length ? '（有 ' + aiUncertain.value.length + ' 项需确认）' : '')))
      return true
    }
    aiTaskState.value = 'failed'
    if (!auto) showToast('AI 没生成出来,试试换张图')
    return false
  } catch (err) {
    console.error('[AI copy]', err)
    aiTaskState.value = 'failed'
    // 自动触发时不弹错(避免打扰),手动点 AI 时明确提示
    if (!auto) showToast((err && err.message) || 'AI 文案生成失败')
    return false
  } finally {
    closeToast()
  }
}

function onAICopy() {
  if (!requireLogin()) return
  return runAICopy({ auto: false })
}

// 未央 2026-10-08 · P1-3 AI 智能定价:类目变化时拉建议
async function fetchPricingSuggest() {
  if (!form.category) return
  pricingLoading.value = true
  try {
    const res = await pricingApi.suggest({ category_code: form.category })
    if (res && res.code === 0 && res.data) {
      pricingSuggest.value = res.data
    }
  } catch (err) {
    console.warn('[pricing suggest]', err.message)
  } finally {
    pricingLoading.value = false
  }
}

// 未央 2026-10-04 · AI 确认弹窗处理(沐燊 07:33 拍板)
async function onAIConfirmGenerate() {
  // 用户确认:打包一次性调用 AI 生成标题+正文+联盟点评+话题标签
  showAIConfirm.value = false
  await runAICopy({ auto: false })
}
function onAIConfirmSkip() {
  // 用户跳过:不启用 AI,直接发布
  showAIConfirm.value = false
  showToast('已跳过 AI 生成,可手动填写或点 ✨ AI 按钮')
}

// ─── 闲鱼式自动文案 ───
// 触发条件(全部满足):
//   已登录 + 至少 1 张图 + 正文未被用户手改过
// 覆盖策略:
//   - 正文为空 → 直接生成回填
//   - 正文 == 上次自动生成的文案(未编辑) → 换类目/加图后重新生成
//   - 用户手写过正文 → 永不自动覆盖(手动 ✨ 仍可)
const lastAutoText = ref('')
const autoAI = reactive({ key: '', running: false, timer: null })
const autoKey = computed(() => images.filter(Boolean).length + '|' + form.category)

// 未央 2026-10-04 · 沐燊 07:33 拍板: 关闭自动触发,改为所有卡槽图片加载完成后弹确认弹窗
// 原自动触发逻辑已禁用,改为 watch images[9](第 10 张图)嵌入完成后弹确认
// 未央 2026-10-04 · 修 AI 确认弹窗触发条件(沐燊 07:49 反馈):
// 不再依赖第 10 张图(images[9]),改为监听图片总数,总数 ≥3 且停止上传 1.5s 后弹确认
let aiConfirmTimer = null
watch(
  () => images.filter(Boolean).length,
  (count) => {
    if (aiConfirmShown.value) return
    if (count < 3) return
    // 防抖 1.5s: 批量上传时等全部完成再弹
    if (aiConfirmTimer) clearTimeout(aiConfirmTimer)
    aiConfirmTimer = setTimeout(() => {
      if (!aiConfirmShown.value && images.filter(Boolean).length >= 3) {
        showAIConfirm.value = true
        aiConfirmShown.value = true
      }
    }, 1500)
  }
)

// 未央 2026-10-08 · P1-3:类目变化时拉 AI 定价建议(1.5s 防抖,避免切换时频繁调用)
watch(() => form.category, () => {
  if (pricingDebounceTimer) clearTimeout(pricingDebounceTimer)
  pricingDebounceTimer = setTimeout(fetchPricingSuggest, 1500)
})

// 未央 2026-10-07 · 沐燊 23:48 拍板: 监听所有表单字段,触发自动保存
// 监听内容:form(images/offsets/template/texts/watermark)
watch(
  () => [
    form.title, form.content, form.category, form.publishType,
    form.price, form.duration, form.package_includes, form.contact, form.syncWechat,
    JSON.stringify([...form.tags]),
    JSON.stringify([...images]),
    JSON.stringify(offsets),
    detailTemplate.value,
    JSON.stringify(heroTexts),
    reviewText.value,
    JSON.stringify(detailTexts),
    watermarkEnabled.value,
    // 未央 2026-12-29 · 套餐化字段也触发自动保存
    JSON.stringify(packageVersions.value),
    JSON.stringify(archive),
    JSON.stringify(posters.value),
    feedbackText.value,
    brandIdea.value,
    afterSale.value
  ],
  () => triggerAutoSave(),
  { deep: false }
)

// 保留 maybeAutoAICopy 但不再自动触发(仅手动点 ✨ AI 按钮时调用)
function maybeAutoAICopy() {
  // 自动触发已禁用(沐燊 07:33 拍板: 避免上传一张就触发一次,导致并发过高)
  // 如需恢复自动触发,取消下面注释
  // if (!hasToken()) return
  // if (images.filter(Boolean).length === 0) return
  // if (form.content && form.content !== lastAutoText.value) return
  // ... 原逻辑 ...
}

// 工具按钮
function onInsertEmoji() {
  form.content += '💕'
}
function onInsertTopic() {
  form.content += '#喜事#'
}
function onInsertImage() {
  showToast('图片已在上传区管理')
}

// 草稿（沐燊 7/12 22:05 优先级 D · 2026-09-23 改造: 走后端持久化 /api/good-items/drafts）
async function onSaveDraft() {
  if (!requireLogin()) return
  try {
    const payload = {
      id: currentDraftId,  // null = 新建,有值 = 更新
      title: form.title,
      title_en: form.titleEn || undefined,
      content: form.content,
      category_code: form.category,
      tags: [...form.tags],
      syncWechat: form.syncWechat,
      images: await Promise.all([...images].filter(Boolean).map(u => toOssUrl(u))),
      offsets: JSON.parse(JSON.stringify(offsets)),
      detailTemplate: detailTemplate.value,
      heroTexts: JSON.parse(JSON.stringify(heroTexts)),
      reviewText: reviewText.value,
      detailTexts: JSON.parse(JSON.stringify(detailTexts)),
      watermarkEnabled: watermarkEnabled.value,
      // P2-4X Phase 3 · 香水时代品牌信息
      brand: form.brand || '',
      designer: form.designer || '',
      tone: form.tone || ''
    }
    const res = await goodItemsApi.saveDraft(payload)
    if (res && res.data && res.data.id) currentDraftId = res.data.id
    showToast('已保存到草稿箱')
    // 跳转到草稿箱页面查看
    setTimeout(() => router.push('/good-item-drafts'), 600)
  } catch (err) {
    console.error('[save draft]', err)
    showToast((err && err.message) || '保存失败')
  }
}

// 未央 2026-10-07 · 自动保存到后端(30s 防抖,dirty 才存,silent)
async function autoSaveToBackend() {
  if (!hasToken()) return       // 未登录不存
  if (!autoSaveState.dirty) return  // 无变更不存
  try {
    const payload = {
      id: currentDraftId,
      title: form.title,
      title_en: form.titleEn || undefined,
      content: form.content,
      category_code: form.category,
      tags: [...form.tags],
      syncWechat: form.syncWechat,
      images: await Promise.all([...images].filter(Boolean).map(u => toOssUrl(u))),
      offsets: JSON.parse(JSON.stringify(offsets)),
      detailTemplate: detailTemplate.value,
      heroTexts: JSON.parse(JSON.stringify(heroTexts)),
      reviewText: reviewText.value,
      detailTexts: JSON.parse(JSON.stringify(detailTexts)),
      watermarkEnabled: watermarkEnabled.value,
      // P2-4X Phase 3 · 香水时代品牌信息
      brand: form.brand || '',
      designer: form.designer || '',
      tone: form.tone || ''
    }
    const res = await goodItemsApi.saveDraft(payload)
    if (res && res.data && res.data.id) {
      currentDraftId = res.data.id
      autoSaveState.lastSavedAt = Date.now()
      autoSaveState.dirty = false
      const t = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      autoSaveState.indicator = `✓ 已自动保存 ${t}`
      console.log('[auto-save] saved at', t)
    }
  } catch (err) {
    console.warn('[auto-save] 后端失败,localStorage 兜底:', err.message)
    // 失败不打扰用户,localStorage 已存,有网时下次手存即可
  }
}

// 未央 2026-10-07 · 自动保存到 localStorage(1s 防抖,只存 form 字段,不含 base64 图避免超 5MB)
function autoSaveToLocal() {
  if (localStorageTimer) clearTimeout(localStorageTimer)
  localStorageTimer = setTimeout(() => {
    try {
      const draft = {
        form: {
          title: form.title,
          title_en: form.titleEn || undefined,
          content: form.content,
          category: form.category,
          tags: [...form.tags],
          publishType: form.publishType,
          price: form.price,
          duration: form.duration,
          package_includes: form.package_includes,
          contact: form.contact,
          syncWechat: form.syncWechat
        },
        offsets: JSON.parse(JSON.stringify(offsets)),
        detailTemplate: detailTemplate.value,
        heroTexts: JSON.parse(JSON.stringify(heroTexts)),
        reviewText: reviewText.value,
        detailTexts: JSON.parse(JSON.stringify(detailTexts)),
        watermarkEnabled: watermarkEnabled.value,
        // 未央 2026-12-29 · 套餐化字段一起落本地草稿
        packageVersions: JSON.parse(JSON.stringify(packageVersions.value)),
        archive: JSON.parse(JSON.stringify(archive)),
        posters: JSON.parse(JSON.stringify(posters.value)),
        feedbackText: feedbackText.value,
        brandIdea: brandIdea.value,
        afterSale: afterSale.value,
        savedAt: Date.now()
      }
      localStorage.setItem(DRAFT_LOCAL_KEY, JSON.stringify(draft))
    } catch (e) {
      console.warn('[localStorage save] 超容量或被禁用:', e.message)
    }
  }, 1000)
}

// 未央 2026-10-07 · 触发自动保存的统一入口(debounce + 同时更新后端+本地)
function triggerAutoSave() {
  autoSaveState.dirty = true
  autoSaveToLocal()
  if (autoSaveBackendTimer) clearTimeout(autoSaveBackendTimer)
  autoSaveBackendTimer = setTimeout(autoSaveToBackend, 30000)  // 30s 防抖
}

// 未央 2026-10-07 · 退出确认(脏数据时弹原生对话框)
function onBeforeUnload(e) {
  if (autoSaveState.dirty) {
    e.preventDefault()
    e.returnValue = '已自动保存草稿,确定离开吗?'
    return '已自动保存草稿,确定离开吗?'
  }
}

// 草稿恢复（沐燊 2026-09-23 改造:从后端 /api/good-items/drafts/:id 拉取,不再读 sessionStorage）
async function restoreDraft() {
  const draftId = route.query.restore
  if (!draftId) return
  try {
    const res = await goodItemsApi.draftDetail(draftId)
    const data = res && res.data
    if (!data) return
    form.title = data.title || ''
    form.content = data.content || ''
    form.category = data.category_code || 'wedding'
    form.tags = [...(data.tags || [])]
    form.syncWechat = !!data.syncWechat
    if (Array.isArray(data.images)) {
      // 重置 images reactive
      for (let i = 0; i < 10; i++) {
        images[i] = data.images[i] || null
      }
    }
    // 沐燊 7/12 23:50 恢复偏移 + 模板选择
    if (data.offsets) {
      Object.keys(data.offsets).forEach(k => {
        offsets[k] = data.offsets[k]
      })
    }
    if (data.detailTemplate) {
      detailTemplate.value = data.detailTemplate
    }
    // 沐燊 7/13 01:28 恢复 4 类文本
    if (data.heroTexts) {
      Object.keys(data.heroTexts).forEach(k => {
        if (heroTexts[k] !== undefined) heroTexts[k] = data.heroTexts[k]
      })
    }
    if (data.reviewText !== undefined) reviewText.value = data.reviewText
    if (data.detailTexts) {
      Object.keys(data.detailTexts).forEach(k => {
        if (detailTexts[k] !== undefined) detailTexts[k] = data.detailTexts[k]
      })
    }
    if (data.watermarkEnabled !== undefined) watermarkEnabled.value = data.watermarkEnabled
    // P2-4X Phase 3 · 香水时代品牌信息还原
    if (data.brand !== undefined) form.brand = data.brand || ''
    if (data.designer !== undefined) form.designer = data.designer || ''
    if (data.tone !== undefined) form.tone = data.tone || ''
    currentDraftId = data.id
    showToast('草稿已恢复')
  } catch (e) {
    console.error('[Restore]', e)
    showToast('恢复草稿失败')
  }
}

// 预览(未央 2026-10-08 · P1-2: 改用 ProductDetail.vue 预览模式,保持样式一致)
function onPreview() {
  if (!form.title) {
    showToast('请先填写标题')
    return
  }
  // 把当前表单数据存 sessionStorage,ProductDetail.vue 预览模式读这个
  const draft = {
    title: form.title,
    titleEn: form.titleEn,
    category: form.category,
    price: form.price,
    tags: [...form.tags],
    content: form.content,
    // 未央 2026-12-29 · 保留 10 槽位（含空位），预览按与后端 deriveImages 相同的规则切分轮播/实拍/点评图
    images: [...images],
    offsets: JSON.parse(JSON.stringify(offsets)),
    detailTemplate: detailTemplate.value,
    heroTexts: JSON.parse(JSON.stringify(heroTexts)),
    reviewText: reviewText.value,
    detailTexts: JSON.parse(JSON.stringify(detailTexts)),
    watermarkEnabled: watermarkEnabled.value,
    // 未央 2026-12-29 · 套餐化字段（预览与发布共用同一批数据）
    ...buildPackageContent(),
    feedback: { text: String(feedbackText.value || '').trim(), images: [] },
    faqs: faqs.value.map((f) => ({ q: (f.q || '').trim(), a: (f.a || '').trim() })).filter((f) => f.q && f.a),
    savedAt: Date.now()
  }
  try {
    sessionStorage.setItem('good-item-preview-draft', JSON.stringify(draft))
  } catch (e) {
    console.warn('[preview] sessionStorage 写入失败:', e)
  }
  // 跳 ProductDetail.vue 预览模式(/product/preview 是预留 id)
  router.push('/product/preview')
}

// 发布
// G3+G4（未央 2026-11-27 · 沐燊拍板）：去掉提交前确认弹窗，点击即刻进入'发布中'态；
// 成功后不再固定等 1.5s，立即返回并用 toast 承接；失败恢复按钮可重试。
const isPublishing = ref(false)
async function onPublish() {
  if (isPublishing.value) return
  if (!requireLogin()) return
  if (!form.title) { showToast('请填写标题'); return }
  if (!form.price) { showToast('请填写价格（人工填写）'); return }
  if (images.filter(Boolean).length === 0) { showToast('请至少上传 1 张图片'); return }

  isPublishing.value = true
  showToast('正在发布…')

  try {
    // 1) 图片上传到服务端（裁切 / 压缩由服务端完成）
    const server = await ensureServerImages()
    const imgs = server.map((im, i) => ({
      id: im.id,
      orig_url: im.orig_url,
      thumb_url: im.thumb_url,
      crops: im.crops,
      sort: i,
    }))
    // 2) 组装 v1 content（白名单字段，模板/布局由服务端模板控制）
    const content = {
      template_code: 'template-v1',
      template_version: 1,
      title: form.title.trim(),
      title_en: form.titleEn || '',
      price_low: form.price,
      tags: form.tags,
      intro: form.content || '',
      images: imgs,
      cover_image_id: imgs[0].id,
      price_high: form.price,
      review_text: reviewText.value || '',
      // 未央 2026-12-29 · 套餐化改版字段（套餐版本 / 搭配寓意档案 / 海报 / 品牌理念 / 售后备注 / 买家反馈）
      ...buildPackageContent(),
      review_image_id: (imgs[9] && imgs[9].id) || undefined,
      feedback: { text: String(feedbackText.value || '').trim(), images: [] },
      faqs: faqs
        .map((f) => ({ q: (f.q || '').trim(), a: (f.a || '').trim() }))
        .filter((f) => f.q && f.a),
      ai: {
        generated: aiTaskState.value === 'done',
        uncertain: aiUncertain.value,
      },
    }
    // 3) 先存草稿（detail-drafts），再发布
    if (!v1Draft.id) {
      const res = await goodItemsApi.detailDraft(content)
      v1Draft.id = res.data.id
      v1Draft.rev = res.data.rev
    } else {
      const res = await goodItemsApi.saveContent(v1Draft.id, content, v1Draft.rev)
      v1Draft.rev = res.data.rev
    }
    const pub = await goodItemsApi.publishDetail(v1Draft.id, {})
    closeToast()
    showToast('发布成功')
    if (autoSaveBackendTimer) { clearTimeout(autoSaveBackendTimer); autoSaveBackendTimer = null }
    if (localStorageTimer) { clearTimeout(localStorageTimer); localStorageTimer = null }
    autoSaveState.dirty = false
    autoSaveState.indicator = ''
    try { localStorage.removeItem(DRAFT_LOCAL_KEY) } catch (e) {}
    router.replace('/product/' + ((pub && pub.data && pub.data.id) || v1Draft.id))
  } catch (err) {
    closeToast()
    console.error('[publish v1]', err)
    showToast((err && err.message) || '发布失败，请重试')
  } finally {
    isPublishing.value = false
  }
}
// P2-4-A · 错误兜底 state(errorCaptured 触发)
import { onErrorCaptured } from 'vue'
const pageError = ref('')
const pageErrorTitle = ref('页面加载出错')
function reloadPage() {
  window.location.reload()
}

// P2-4-A · 错误兜底 hook(参照 Vue 3 官方 errorCaptured API)
// 子组件 throw 时捕获,显示 fallback UI 而不是白屏
onErrorCaptured((err, instance, info) => {
  console.error('[PublishPage errorCaptured]', err, instance, info)
  pageError.value = (err && err.message) || '未知错误'
  return false  // 不向上冒泡
})

// 沐燊 2026-09-23 改造:restore 改为草稿 ID（/good-item-publish?restore=<draftId>）
// P1（2026-11-06）：商品发布能力必须由服务端下发；默认关闭，拉不到就不给商品入口
const canPublishProduct = ref(false)

onMounted(async () => {
  // 同步登录态(从登录页返回时)
  isLoggedIn.value = hasToken()
  if (route.query.restore) {
    restoreDraft()
  }
  // 未央 2026-10-07 · 沐燊 23:48 拍板: 注册退出监听 + 检查本地草稿
  window.addEventListener('beforeunload', onBeforeUnload)
  try {
    const stored = localStorage.getItem(DRAFT_LOCAL_KEY)
    if (stored) {
      const draft = JSON.parse(stored)
      const agoMin = Math.round((Date.now() - draft.savedAt) / 60000)
      console.log('[local-draft] 本地有草稿,', agoMin, '分钟前保存')
      // 如果本地草稿比后端新(后端没保存过),提示用户
      if (!currentDraftId && agoMin < 60) {
        showToast(`检测到本地草稿(${agoMin}分钟前),刷新页面可恢复`)
      }
    }
  } catch (e) {}

  // P1：拉服务端模板能力（失败即保持 false → 只显示"心得分享"）
  try {
    const opts = await getPublishOptions()
    canPublishProduct.value = !!(opts?.templates || []).some(
      (t) => t.code === 'merchant.product' && t.implemented
    )
  } catch (e) {
    canPublishProduct.value = false
  }
  if (!canPublishProduct.value && form.publishType === 'product') {
    form.publishType = 'ugc' // 兜底：无商品能力时不允许停在商品态
  }
})

// 未央 2026-10-07 · 退出清理(移除 beforeunload + 最后一次保存)
onUnmounted(() => {
  window.removeEventListener('beforeunload', onBeforeUnload)
  if (autoSaveState.dirty) autoSaveToBackend()  // 离开前最后一次保存
})
</script>
