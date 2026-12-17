// jianchu.js · 十二建星（建除十二神）择吉日底层参考
// 2026-12-17 19:08 沐燊口诀：建满平收黑，除危定执黄；成开皆可用，闭破不可当。
// 推法：以节气月定「月建」（立春后正月建寅，依次顺推），日支与月建同者为「建」，
//       其后按地支顺行：建、除、满、平、定、执、破、危、成、收、开、闭。

import { calendar } from 'lunar-calendar'

const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
const JIANCHU = ['建', '除', '满', '平', '定', '执', '破', '危', '成', '收', '开', '闭']

// 黄道（吉）/ 黑道（凶）——按沐燊口诀口径
export const JIANCHU_GOOD = ['除', '危', '定', '执', '成', '开']
export const JIANCHU_BLACK = ['建', '满', '平', '收', '闭', '破']
export const JIANCHU_KOUJUE = '建满平收黑，除危定执黄；成开皆可用，闭破不可当。'

// 十二节 → 节气月建支
const JIE_QI = {
  小寒: '丑', 立春: '寅', 惊蛰: '卯', 清明: '辰', 立夏: '巳', 芒种: '午',
  小暑: '未', 立秋: '申', 白露: '酉', 寒露: '戌', 立冬: '亥', 大雪: '子',
}

const YI_JI = {
  建: { yi: ['出行', '祈福', '求财', '入学'], ji: ['动土', '开仓', '掘井'] },
  除: { yi: ['除服', '疗病', '扫舍', '解除'], ji: ['求财', '出行', '嫁娶'] },
  满: { yi: ['祭祀', '祈福', '开市', '交易'], ji: ['服药', '赴任', '求医'] },
  平: { yi: ['嫁娶', '修造', '平治', '安床'], ji: ['诉讼', '出行', '挖井'] },
  定: { yi: ['冠笄', '嫁娶', '修造', '立券'], ji: ['诉讼', '出行', '词讼'] },
  执: { yi: ['捕捉', '收敛', '造仓', '筑堤'], ji: ['开市', '移徙', '出行'] },
  破: { yi: ['破屋', '坏垣', '求医', '拆卸'], ji: ['嫁娶', '开市', '安葬'] },
  危: { yi: ['安床', '祭祀', '结网', '纳采'], ji: ['登高', '出行', '行船'] },
  成: { yi: ['开市', '嫁娶', '入学', '交易'], ji: ['诉讼', '争讼'] },
  收: { yi: ['纳财', '纳畜', '进人口', '捕捉'], ji: ['出行', '放债', '安葬'] },
  开: { yi: ['祭祀', '祈福', '开市', '嫁娶', '入学'], ji: ['安葬', '破土'] },
  闭: { yi: ['筑堤', '埋穴', '安葬', '修补'], ji: ['开市', '出行', '求医', '嫁娶'] },
}

function monthDataOf(year, month) {
  try {
    return calendar(year, month, 1).monthData || []
  } catch (e) {
    return []
  }
}

function sortDays(a, b) {
  return (a.year - b.year) || (a.month - b.month) || (a.day - b.day)
}

// 某年某月的建除对照表（day -> info）
export function monthJianChuMap(year, month) {
  const map = new Map()
  const all = []
  for (const delta of [-1, 0, 1]) {
    const m = month + delta
    const y = year + Math.floor((m - 1) / 12)
    const mm = ((m - 1) % 12 + 12) % 12 + 1
    all.push(...monthDataOf(y, mm))
  }
  const jies = all.filter((d) => JIE_QI[d.term]).sort(sortDays)
  const days = all.filter((d) => d.year === year && d.month === month)

  for (const target of days) {
    const stamp = target.year * 10000 + target.month * 100 + target.day
    let cur = null
    for (const j of jies) {
      const t = j.year * 10000 + j.month * 100 + j.day
      if (t <= stamp) cur = j
      else break
    }
    const buildZhi = cur ? JIE_QI[cur.term] : '寅'
    const dayZhi = target.GanZhiDay ? String(target.GanZhiDay).slice(-1) : '子'
    const idx = (ZHI.indexOf(dayZhi) - ZHI.indexOf(buildZhi) + 12) % 12
    const name = JIANCHU[idx] || '建'
    const tone = JIANCHU_GOOD.includes(name) ? 'good' : 'black'
    const rj = YI_JI[name] || { yi: [], ji: [] }
    map.set(target.day, {
      day: target.day,
      name,
      tone,
      good: tone === 'good',
      ganzhiDay: target.GanZhiDay || '',
      jieTerm: cur ? cur.term : '',
      monthBuild: buildZhi,
      lunar: `${target.lunarMonthName || ''}${target.lunarDayName || ''}`,
      yi: rj.yi,
      ji: rj.ji,
    })
  }
  return map
}

// 单日建除
export function jianChuOf(year, month, day) {
  return monthJianChuMap(year, month).get(day) || null
}

// 该月黄道（吉）日集合
export function luckyDaysOfMonth(year, month) {
  const set = new Set()
  monthJianChuMap(year, month).forEach((info, d) => {
    if (info.good) set.add(d)
  })
  return set
}
