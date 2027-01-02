// 喜事片场 · 素材库（原创婚礼向，2027-01-02 未央）
// 结构对齐 www.kingalexren.com 的能力面：节奏/画幅/转场库/运镜库/主角/4 级地域/6 类地域设定/作品状态
// ⚠️ 文案全部为甜蜜联盟原创（婚礼向），未引用对方任何内容

export const FILM_RATIOS = ['16:9', '9:16', '1:1', '4:3']

// 剪辑节奏：label / 段落数 / 镜头数
export const FILM_PACES = [
  { label: '舒展', chapters: 8, shots: 12 },
  { label: '丰富', chapters: 12, shots: 20 },
  { label: '紧凑', chapters: 14, shots: 24 },
]

export const FILM_PACE_RANGE = {
  舒展: { minShots: 8, maxShots: 12 },
  丰富: { minShots: 12, maxShots: 20 },
  紧凑: { minShots: 14, maxShots: 24 },
}

// 预设主角（婚礼向）
export const FILM_ROLES = [
  {
    id: 'lamb',
    name: '小羊吉祥物',
    desc: '一只圆润的白色小羊玩偶担当主角：卷曲羊毛、黑色小眼、短腿圆蹄，不穿人类衣服，靠耳朵和蹄子的小动作传情。全片造型一致，出现在每个段落的关键位置。',
    tag: '2027 羊年',
  },
  {
    id: 'couple',
    name: '新婚情侣',
    desc: '一对新人始终同框：新娘穿米白缎面长纱，新郎穿深色西装，全程保持发型、身形与服装一致。以眼神、手势和并肩走位讲情绪。',
    tag: '默认主角',
  },
  {
    id: 'bride',
    name: '新娘单人',
    desc: '全程只跟随新娘：米白长纱、盘发、手捧浅色花束，保持脸部与服装一致。以回眸、低头、抬手的小动作传情。',
    tag: '单人视角',
  },
  {
    id: 'groom',
    name: '新郎单人',
    desc: '全程只跟随新郎：深色西装、白衬衫、胸前喜字襟花，保持造型一致。以整理袖口、抬头、等待的姿态推进情绪。',
    tag: '单人视角',
  },
  {
    id: 'parents',
    name: '父母送嫁',
    desc: '新娘父母与新郎父母四位长辈交替出现：父亲深色中山装、母亲暗红旗袍，保持年龄与服装一致。以手部特写和眼神为主。',
    tag: '亲情视角',
  },
  {
    id: 'pet',
    name: '萌宠见证',
    desc: '一只系红领结的小狗全程跟随：白色卷毛、红色蝴蝶结，保持体型与毛色一致。用奔跑、蹲坐、歪头表达见证感。',
    tag: '趣味视角',
  },
  {
    id: 'mascot',
    name: '喜字吉祥物',
    desc: '一个圆润的「囍」字吉祥物：大红色布偶身体、金色描边、短手短脚，保持造型一致。用笨拙的舞蹈和举牌动作带动节奏。',
    tag: '卡通视角',
  },
]

// 4 级地域：省 → 市 → 场地 → 主题
// 每个节点带 6 类地域设定：文化 / 服饰 / 场景路线 / 地方风味 / 民俗现场 / 标志运镜
export const FILM_REGIONS = [
  {
    code: '41', name: '河南省', level: 'province',
    culture: '中原婚俗与礼乐传统', costume: '暗红秀禾配金线绣纹', route: '古城门、鼓楼长街、老宅天井',
    flavor: '喜馍、八大碗', custom: '迎亲花轿、拜堂礼', camera: '俯拍院落中轴对称',
    children: [
      {
        code: '4113', name: '南阳市', level: 'city',
        culture: '汉风与中原喜俗交融', costume: '秀禾加身、红盖头', route: '府衙仪门、白河岸、古街石板路',
        flavor: '方城烩面、南阳黄牛肉、喜馍', custom: '抬花轿、撒喜糖', camera: '穿仪门直推',
        children: [
          { code: '411302', name: '南阳府衙', level: 'venue', culture: '明清衙署礼制空间', costume: '秀禾配金绣', route: '仪门、大堂、后宅天井', flavor: '喜宴八大碗', custom: '拜堂、跨火盆', camera: '中轴对称缓推' },
          { code: '411303', name: '白河湿地公园', level: 'venue', culture: '河岸婚俗拍摄', costume: '轻纱白裙', route: '亲水平台、芦苇栈道、落日堤坝', flavor: '河鲜喜宴', custom: '放河灯祈福', camera: '低机位贴水面跟拍' },
        ],
      },
      {
        code: '4101', name: '郑州市', level: 'city',
        culture: '中原都会新式婚礼', costume: '红色礼服配白纱双造型', route: '老城墙、CBD 天际线、婚宴酒店', flavor: '烩菜、胡辣汤', custom: '接亲游戏、通关拦门', camera: '升降镜头对比古今',
        children: [
          { code: '410102', name: '郑州二七塔商圈', level: 'venue', culture: '城市地标见证', costume: '礼服双造型', route: '塔下广场、老街骑楼、夜间车流', flavor: '夜市小吃', custom: '地标打卡合影', camera: '环绕推近' },
        ],
      },
    ],
  },
  {
    code: '32', name: '江苏省', level: 'province',
    culture: '江南水乡婚俗', costume: '秀禾配水乡蓝印花布元素', route: '水巷、石桥、园林月门',
    flavor: '船点、蟹宴、桂花糖藕', custom: '摇橹迎亲、跨桥', camera: '穿月门推进',
    children: [
      {
        code: '3205', name: '苏州市', level: 'city',
        culture: '园林婚礼与苏绣细作', costume: '苏绣秀禾、宋式婚礼服', route: '园林回廊、平江河、石桥水巷', flavor: '苏式船点、松鼠鳜鱼', custom: '摇橹船迎亲、跨桥祈福', camera: '沿回廊横移',
        children: [
          { code: '320502', name: '拙政园', level: 'venue', culture: '园林借景美学', costume: '宋制婚服', route: '远香堂、小飞虹、听雨轩', flavor: '苏式船点', custom: '园中拜堂、题诗', camera: '穿月门推近' },
          { code: '320504', name: '平江路水巷', level: 'venue', culture: '水巷生活烟火', costume: '蓝印花布配白纱', route: '水巷石桥、沿河民居、乌篷船', flavor: '桂花糖粥', custom: '摇橹迎亲', camera: '贴水面低跟' },
        ],
      },
    ],
  },
  {
    code: '33', name: '浙江省', level: 'province',
    culture: '浙东滨海与江南雅集', costume: '中式立领配轻纱', route: '海岛栈道、石屋渔村、茶园',
    flavor: '海鲜喜宴、龙井、年糕', custom: '过桥、抛绣球', camera: '航拍转地面俯冲',
    children: [
      {
        code: '3302', name: '宁波市', level: 'city',
        culture: '港城婚俗与渔家喜庆', costume: '红色礼服配渔家风元素', route: '老外滩、石库门、港口气口', flavor: '海鲜十六碗', custom: '渔家锣鼓迎亲', camera: '沿码头横移',
        children: [
          { code: '330203', name: '宁波老外滩', level: 'venue', culture: '近代开埠风情', costume: '复古西装配旗袍', route: '教堂前广场、石库门、江岸', flavor: '海鲜拼盘', custom: '教堂前誓言', camera: '穿门直推' },
        ],
      },
      {
        code: '3303', name: '温州市', level: 'city',
        culture: '瓯越民俗与海岛婚礼', costume: '红色秀禾配金饰', route: '海岛礁石、渔村渔船、海岛草坪', flavor: '海鲜宴、鱼丸', custom: '出海迎亲、验船长', camera: '海边跟拍',
        children: [
          { code: '330305', name: '洞头海岛', level: 'venue', culture: '海岛婚礼仪式', costume: '轻纱海风造型', route: '礁石长堤、海边草坪、灯塔', flavor: '渔家海鲜', custom: '灯塔下定情', camera: '环绕海风推近' },
        ],
      },
    ],
  },
  {
    code: '51', name: '四川省', level: 'province',
    culture: '巴蜀婚俗与茶馆烟火', costume: '蜀绣旗袍、红色对襟', route: '古镇茶馆、竹林小院、川西林盘',
    flavor: '川味喜宴、盖碗茶、糖油果子', custom: '拜堂喝盖碗茶、闹新房', camera: '竹林穿行缓推',
    children: [
      {
        code: '5101', name: '成都市', level: 'city',
        culture: '市井烟火与婚宴流水席', costume: '红色旗袍配川绣', route: '老茶馆、宽窄巷子、川西小院', flavor: '九大碗、盖碗茶', custom: '茶馆定亲、撒喜糖', camera: '穿茶馆门洞推近',
        children: [
          { code: '510104', name: '宽窄巷子', level: 'venue', culture: '川西民居院落', costume: '旗袍配红围巾', route: '院落门头、青砖墙、灯笼长廊', flavor: '三大炮、蛋烘糕', custom: '挂灯笼、写喜帖', camera: '沿青砖墙横移' },
        ],
      },
    ],
  },
  {
    code: '35', name: '福建省', level: 'province',
    culture: '闽南宗族婚俗与海丝记忆', costume: '惠安女服饰元素、红色秀禾', route: '红砖古厝、土楼圆院、海边渔港',
    flavor: '海蛎煎、面线糊、喜饼', custom: '跨火盆、敬茶、簪花围', camera: '俯冲穿过土楼圆院',
    children: [
      {
        code: '3502', name: '厦门市', level: 'city',
        culture: '海岛婚礼与闽南礼俗', costume: '白纱配簪花围', route: '鼓浪屿老别墅、环岛路、渔港', flavor: '沙茶面、喜饼', custom: '敬茶、簪花围', camera: '沿海岸线低跟',
        children: [
          { code: '350203', name: '鼓浪屿', level: 'venue', culture: '万国建筑与海岛风情', costume: '白纱配花环', route: '老别墅廊柱、海边礁石、钢琴小路', flavor: '海蛎煎', custom: '敬茶、钢琴前许诺', camera: '穿过廊柱推近' },
        ],
      },
    ],
  },
]

// 主题（第 4 级，非地域）：选择后覆盖 6 类设定
export const FILM_THEMES = [
  { code: 'theme-cn', name: '中式喜宴', level: 'theme', culture: '传统礼制与喜庆红色', costume: '秀禾、马面裙、凤冠', route: '红毯、喜字影壁、圆桌喜宴', flavor: '喜宴八大碗、喜糖', custom: '拜堂、掀盖头、敬茶', camera: '中轴对称缓推' },
  { code: 'theme-lawn', name: '草坪仪式', level: 'theme', culture: '户外婚礼与自然光影', costume: '轻纱、浅色西装', route: '花门、草坪通道、观礼椅阵', flavor: '下午茶自助', custom: '入场、誓言、抛捧花', camera: '逆光剪影慢推' },
  { code: 'theme-island', name: '海岛旅拍', level: 'theme', culture: '海风与远行的承诺', costume: '轻纱、短款礼服', route: '礁石、栈桥、灯塔、海边草坪', flavor: '海鲜烧烤', custom: '放漂流瓶', camera: '航拍俯冲转贴海跟拍' },
  { code: 'theme-oldtown', name: '古镇迎亲', level: 'theme', culture: '街巷婚俗与传统婚礼', costume: '秀禾、蓝印花布', route: '石桥、水巷、古宅天井', flavor: '船点、地方小吃', custom: '抬花轿、过桥', camera: '穿门直推' },
  { code: 'theme-snow', name: '雪景婚礼', level: 'theme', culture: '北国雪原与温暖的相遇', costume: '毛领大衣配白纱', route: '雪松林、木屋、雪地车辙', flavor: '热红酒、烤栗子', custom: '雪地写下姓名', camera: '升格慢推' },
  { code: 'theme-newyear', name: '新春团圆', level: 'theme', culture: '年俗与阖家团圆', costume: '红色毛衣、唐装、新中式', route: '老家门口、年夜饭圆桌、灯笼长廊', flavor: '饺子、年糕、腊味', custom: '贴春联、放鞭炮、发红包', camera: '门口横移转俯拍圆桌' },
  { code: 'theme-temple-fair', name: '庙会舞龙', level: 'theme', culture: '岁时庙会与舞龙舞狮', costume: '红色棉袄、棉帽', route: '庙会牌楼、灯笼街、舞龙长队', flavor: '糖葫芦、糖画、炸年糕', custom: '舞龙、敲锣、舞狮采青', camera: '低机位穿人群跟拍' },
  { code: 'theme-fireworks', name: '烟花贺岁', level: 'theme', culture: '守岁烟花与新年祈愿', costume: '毛领大衣、红围巾', route: '楼顶天台、江边、老街落雪', flavor: '热茶、瓜子、橘子', custom: '写心愿牌、放烟花', camera: '仰摇到烟花再落回人脸' },
  { code: 'theme-film', name: '复古胶片', level: 'theme', culture: '90 年代婚宴与录像带', costume: '复古西装、红裙', route: '老影楼、录像厅、老街道', flavor: '喜糖、冰汽水', custom: '拍合影、放录像', camera: '手持微晃跟拍' },
]

// 作品库状态
export const FILM_WORK_STATUS = ['草稿', '待完善', '已定稿', '已发布']

// 角色前缀（提示词里的视觉风格，随主题走）
export const FILM_LOOK = {
  film: '电影感实景光影，细腻毛绒质感。景别和运镜有变化，动作方向一致，以真实接触、遮挡和材质变化自然衔接，转场流畅。内容扎实，不堆砌地标。保持正常速度，时长不足时适当精简内容，严禁加速。原生音画同步，原创背景音乐贯穿，保留环境声与动作音效，无解说、无台词、无字幕。',
}
