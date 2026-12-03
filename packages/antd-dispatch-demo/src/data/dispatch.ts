/**
 * 客运调度管理后台 —— 共享模拟数据层（antd / semi 两套实现共用同一份，确保对照公平）
 *
 * 全部数据为明确标注的模拟数据，不连接任何生产系统、真实乘客或司机信息。
 */

export type TaskStatus = 'pending' | 'assigned' | 'running' | 'completed' | 'cancelled' | 'abnormal'
export type ResourceStatus = 'available' | 'driving' | 'resting' | 'abnormal'

export interface Driver {
  id: string
  name: string
  phone: string
  status: ResourceStatus
  yearsOfService: number
}

export interface Vehicle {
  id: string
  plate: string
  model: string
  seats: number
  status: ResourceStatus
}

export interface TaskLog {
  at: string
  operator: string
  action: string
}

export interface DispatchTask {
  id: string
  code: string
  departAt: string
  lineCode: string
  from: string
  to: string
  driverId: string
  vehicleId: string
  passengers: number
  status: TaskStatus
  remark: string
  timeline: { at: string; label: string; done: boolean }[]
  logs: TaskLog[]
}

export const TASK_STATUS_META: Record<TaskStatus, { label: string; tone: 'default' | 'processing' | 'success' | 'warning' | 'error' }> = {
  pending: { label: '待派单', tone: 'warning' },
  assigned: { label: '已派单', tone: 'processing' },
  running: { label: '执行中', tone: 'processing' },
  completed: { label: '已完成', tone: 'success' },
  cancelled: { label: '已取消', tone: 'default' },
  abnormal: { label: '异常', tone: 'error' },
}

export const RESOURCE_STATUS_META: Record<ResourceStatus, { label: string; tone: 'default' | 'processing' | 'success' | 'warning' | 'error' }> = {
  available: { label: '可用', tone: 'success' },
  driving: { label: '执行中', tone: 'processing' },
  resting: { label: '休息', tone: 'default' },
  abnormal: { label: '异常', tone: 'error' },
}

export const DRIVERS: Driver[] = [
  { id: 'D01', name: '陈立群', phone: '138-0000-0101', status: 'driving', yearsOfService: 9 },
  { id: 'D02', name: '黄敏', phone: '138-0000-0102', status: 'available', yearsOfService: 5 },
  { id: 'D03', name: '周慧敏', phone: '138-0000-0103', status: 'driving', yearsOfService: 7 },
  { id: 'D04', name: '吴建国', phone: '138-0000-0104', status: 'resting', yearsOfService: 12 },
  { id: 'D05', name: '李泽宇', phone: '138-0000-0105', status: 'available', yearsOfService: 3 },
  { id: 'D06', name: '赵丹', phone: '138-0000-0106', status: 'abnormal', yearsOfService: 6 },
  { id: 'D07', name: '孙浩', phone: '138-0000-0107', status: 'driving', yearsOfService: 4 },
  { id: 'D08', name: '林雪', phone: '138-0000-0108', status: 'available', yearsOfService: 8 },
]

export const VEHICLES: Vehicle[] = [
  { id: 'V01', plate: '浙A·D2188', model: '宇通 ZK6122', seats: 49, status: 'driving' },
  { id: 'V02', plate: '浙A·D3456', model: '金龙 XMQ6112', seats: 45, status: 'available' },
  { id: 'V03', plate: '浙A·D7721', model: '宇通 ZK6858', seats: 33, status: 'driving' },
  { id: 'V04', plate: '浙A·D9034', model: '海格 KLQ6796', seats: 29, status: 'available' },
  { id: 'V05', plate: '浙A·D5512', model: '金龙 XMQ6900', seats: 37, status: 'resting' },
  { id: 'V06', plate: '浙A·D6607', model: '宇通 ZK6106', seats: 41, status: 'abnormal' },
]

export const LINES = [
  { code: 'L-102', from: '杭州东站', to: '宁波南站' },
  { code: 'L-208', from: '杭州东站', to: '绍兴客运中心' },
  { code: 'L-315', from: '杭州西站', to: '湖州汽车站' },
  { code: 'L-421', from: '杭州东站', to: '嘉兴南站' },
  { code: 'L-506', from: '萧山机场', to: '义乌商贸城' },
  { code: 'L-611', from: '杭州西站', to: '黄山北站' },
]

const REMARKS = [
  '早高峰加班车，需提前 20 分钟进站',
  '团体包车，含 1 名随车讲解',
  '按调度中心统一指令执行',
  '车辆需完成日检后发车',
  '老年团，安排靠前座位',
  '',
]

/** 固定种子的线性同余伪随机，保证两套实现拿到完全相同的数据 */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648
    return s / 2147483648
  }
}

const rand = seeded(20261203)
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)]

const STATUS_POOL: TaskStatus[] = [
  'pending', 'pending', 'assigned', 'assigned', 'running', 'running',
  'running', 'completed', 'completed', 'completed', 'cancelled', 'abnormal',
]

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function buildTasks(): DispatchTask[] {
  const tasks: DispatchTask[] = []
  const base = new Date('2026-12-03T00:00:00+08:00')

  for (let i = 0; i < 46; i++) {
    const dayOffset = Math.floor(i / 16)
    const hour = 6 + ((i * 3) % 15)
    const minute = (i * 17) % 60
    const depart = new Date(base.getTime() + dayOffset * 86400000 + hour * 3600000 + minute * 60000)
    const line = pick(LINES)
    const status = STATUS_POOL[i % STATUS_POOL.length]
    const driver = status === 'pending' ? null : pick(DRIVERS)
    const vehicle = status === 'pending' ? null : pick(VEHICLES)
    const code = `DD-${depart.getFullYear()}${pad(depart.getMonth() + 1)}${pad(depart.getDate())}-${pad(i + 1)}`
    const departAt = depart.toISOString()

    const timelineBase = [
      { label: '任务创建', offset: -180 },
      { label: '完成派单', offset: -120 },
      { label: '车辆进站', offset: -30 },
      { label: '准点发车', offset: 0 },
      { label: '到达终点', offset: 95 },
    ]
    const reached = status === 'completed' ? 5 : status === 'running' ? 4 : status === 'assigned' ? 3 : status === 'pending' ? 1 : 2

    tasks.push({
      id: `T${pad(i + 1)}`,
      code,
      departAt,
      lineCode: line.code,
      from: line.from,
      to: line.to,
      driverId: driver?.id ?? '',
      vehicleId: vehicle?.id ?? '',
      passengers: 8 + ((i * 7) % 38),
      status,
      remark: REMARKS[i % REMARKS.length],
      timeline: timelineBase.map((t, idx) => ({
        at: new Date(depart.getTime() + t.offset * 60000).toISOString(),
        label: t.label,
        done: idx < reached,
      })),
      logs: [
        { at: new Date(depart.getTime() - 180 * 60000).toISOString(), operator: '调度中心', action: '创建任务' },
        ...(driver
          ? [{ at: new Date(depart.getTime() - 120 * 60000).toISOString(), operator: '调度中心', action: `指派司机 ${driver.name}、车辆 ${vehicle!.plate}` }]
          : []),
        ...(status === 'cancelled'
          ? [{ at: new Date(depart.getTime() - 60 * 60000).toISOString(), operator: '值班长 王强', action: '取消任务，原因：旅客改签' }]
          : []),
        ...(status === 'abnormal'
          ? [{ at: new Date(depart.getTime() - 15 * 60000).toISOString(), operator: '司机 ' + (driver?.name ?? '—'), action: '上报异常：车辆胎压告警' }]
          : []),
      ],
    })
  }
  return tasks
}

export const TASKS: DispatchTask[] = buildTasks()

export const ALL_ROUTES = Array.from(new Set(TASKS.map((t) => t.from + ' → ' + t.to)))

export function driverOf(id: string): Driver | undefined {
  return DRIVERS.find((d) => d.id === id)
}

export function vehicleOf(id: string): Vehicle | undefined {
  return VEHICLES.find((v) => v.id === id)
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  return `${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function formatClock(iso: string): string {
  const d = new Date(iso)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export interface TaskFilters {
  range: [string, string] | null
  lineCode: string | null
  driverId: string | null
  vehicleId: string | null
  status: TaskStatus | null
  keyword: string
}

export const EMPTY_FILTERS: TaskFilters = {
  range: null,
  lineCode: null,
  driverId: null,
  vehicleId: null,
  status: null,
  keyword: '',
}

function dayKey(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** 与两套 UI 无关的纯过滤逻辑，保证筛选语义一致；结果按出发时间升序，两套页面排序一致 */
export function applyFilters(tasks: DispatchTask[], f: TaskFilters): DispatchTask[] {
  const kw = f.keyword.trim().toLowerCase()
  return tasks.filter((t) => {
    if (f.range) {
      const key = dayKey(t.departAt)
      if (key < f.range[0] || key > f.range[1]) return false
    }
    if (f.lineCode && t.lineCode !== f.lineCode) return false
    if (f.driverId && t.driverId !== f.driverId) return false
    if (f.vehicleId && t.vehicleId !== f.vehicleId) return false
    if (f.status && t.status !== f.status) return false
    if (kw) {
      const driver = driverOf(t.driverId)
      const vehicle = vehicleOf(t.vehicleId)
      const hay = [t.code, t.from, t.to, t.remark, driver?.name, vehicle?.plate, t.lineCode]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      if (!hay.includes(kw)) return false
    }
    return true
  }).sort((a, b) => a.departAt.localeCompare(b.departAt))
}

export function activeFilterCount(f: TaskFilters): number {
  let n = 0
  if (f.range) n++
  if (f.lineCode) n++
  if (f.driverId) n++
  if (f.vehicleId) n++
  if (f.status) n++
  if (f.keyword.trim()) n++
  return n
}

export function fleetSummary() {
  const count = (s: ResourceStatus, list: { status: ResourceStatus }[]) => list.filter((x) => x.status === s).length
  return {
    drivers: {
      available: count('available', DRIVERS),
      driving: count('driving', DRIVERS),
      resting: count('resting', DRIVERS),
      abnormal: count('abnormal', DRIVERS),
    },
    vehicles: {
      available: count('available', VEHICLES),
      driving: count('driving', VEHICLES),
      resting: count('resting', VEHICLES),
      abnormal: count('abnormal', VEHICLES),
    },
  }
}

/** 模拟异步请求：可注入延迟与失败，用于验证加载/失败/重试状态 */
export function fetchTasks(options: { delay?: number; fail?: boolean } = {}): Promise<DispatchTask[]> {
  const { delay = 800, fail = false } = options
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) reject(new Error('调度服务暂时不可用（模拟错误，默认 3 次重试内恢复）'))
      else resolve(TASKS)
    }, delay)
  })
}
