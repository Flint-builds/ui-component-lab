import { Button, DatePicker, Input, Select, Space } from '@douyinfe/semi-ui'
import { IconClear, IconSearch } from '@douyinfe/semi-icons'
import {
  activeFilterCount,
  DRIVERS,
  EMPTY_FILTERS,
  LINES,
  TASK_STATUS_META,
  VEHICLES,
  type TaskFilters as TF,
  type TaskStatus,
} from '../data/dispatch'

interface Props {
  value: TF
  onChange: (next: TF) => void
  disabled?: boolean
}

function toDate(s: string) {
  return new Date(`${s}T00:00:00`)
}

function toKey(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** 多条件筛选：日期范围、线路、司机、车辆、状态、关键字、清空 */
export function TaskFilters({ value, onChange, disabled }: Props) {
  const patch = (p: Partial<TF>) => onChange({ ...value, ...p })
  const active = activeFilterCount(value)

  const rangeValue: [Date, Date] | undefined = value.range
    ? [toDate(value.range[0]), toDate(value.range[1])]
    : undefined

  return (
    <div className="filter-bar" role="group" aria-label="任务筛选条件">
      <Space wrap spacing={8}>
        <DatePicker
          type="dateRange"
          value={rangeValue}
          onChange={(dates) => {
            const arr = dates as Date[] | undefined
            if (!arr || arr.length !== 2 || !arr[0] || !arr[1]) {
              patch({ range: null })
              return
            }
            patch({ range: [toKey(arr[0]), toKey(arr[1])] })
          }}
          placeholder={['开始日期', '结束日期']}
          style={{ width: 260 }}
          disabled={disabled}
          aria-label="出发日期范围"
        />

        <Select
          value={value.lineCode ?? undefined}
          onChange={(v) => patch({ lineCode: (v as string) ?? null })}
          optionList={LINES.map((l) => ({ value: l.code, label: `${l.code} ${l.from} → ${l.to}` }))}
          placeholder="全部线路"
          style={{ width: 200 }}
          showClear
          disabled={disabled}
          aria-label="线路"
        />

        <Select
          value={value.driverId ?? undefined}
          onChange={(v) => patch({ driverId: (v as string) ?? null })}
          optionList={DRIVERS.map((d) => ({ value: d.id, label: d.name }))}
          placeholder="全部司机"
          style={{ width: 140 }}
          showClear
          filter
          disabled={disabled}
          aria-label="司机"
        />

        <Select
          value={value.vehicleId ?? undefined}
          onChange={(v) => patch({ vehicleId: (v as string) ?? null })}
          optionList={VEHICLES.map((v) => ({ value: v.id, label: v.plate }))}
          placeholder="全部车辆"
          style={{ width: 160 }}
          showClear
          filter
          disabled={disabled}
          aria-label="车辆"
        />

        <Select
          value={value.status ?? undefined}
          onChange={(v) => patch({ status: (v as TaskStatus) ?? null })}
          optionList={(Object.keys(TASK_STATUS_META) as TaskStatus[]).map((s) => ({
            value: s,
            label: TASK_STATUS_META[s].label,
          }))}
          placeholder="全部状态"
          style={{ width: 140 }}
          showClear
          disabled={disabled}
          aria-label="任务状态"
        />

        <Input
          value={value.keyword}
          onChange={(v) => patch({ keyword: v })}
          prefix={<IconSearch />}
          showClear
          placeholder="任务编号 / 司机 / 车牌 / 备注"
          style={{ width: 260 }}
          disabled={disabled}
          aria-label="关键字搜索"
        />

        <Button icon={<IconClear />} onClick={() => onChange({ ...EMPTY_FILTERS })} disabled={disabled || active === 0}>
          清空筛选{active > 0 ? `（${active}）` : ''}
        </Button>
      </Space>
    </div>
  )
}
