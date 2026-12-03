import { Badge, Button, DatePicker, Input, Select, Space } from 'antd'
import { ClearOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import {
  activeFilterCount,
  DRIVERS,
  LINES,
  TASK_STATUS_META,
  VEHICLES,
  type TaskFilters as TF,
  type TaskStatus,
  EMPTY_FILTERS,
} from '../data/dispatch'

interface Props {
  value: TF
  onChange: (next: TF) => void
  disabled?: boolean
  onSearchSubmit?: () => void
}

/** 多条件筛选：日期范围、线路、司机、车辆、状态、关键字、清空 */
export function TaskFilters({ value, onChange, disabled }: Props) {
  const patch = (p: Partial<TF>) => onChange({ ...value, ...p })
  const active = activeFilterCount(value)

  const rangeValue: [dayjs.Dayjs, dayjs.Dayjs] | null = value.range
    ? [dayjs(value.range[0]), dayjs(value.range[1])]
    : null

  return (
    <div className="filter-bar" role="group" aria-label="任务筛选条件">
      <Space size={[8, 8]} wrap>
        <DatePicker.RangePicker
          value={rangeValue}
          onChange={(dates) => {
            if (!dates || !dates[0] || !dates[1]) {
              patch({ range: null })
              return
            }
            patch({ range: [dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD')] })
          }}
          allowClear
          placeholder={['开始日期', '结束日期']}
          aria-label="出发日期范围"
          disabled={disabled}
          style={{ width: 260 }}
        />

        <Select
          value={value.lineCode ?? undefined}
          onChange={(v) => patch({ lineCode: v ?? null })}
          allowClear
          placeholder="全部线路"
          aria-label="线路"
          disabled={disabled}
          style={{ width: 200 }}
          options={LINES.map((l) => ({ value: l.code, label: `${l.code} ${l.from} → ${l.to}` }))}
        />

        <Select
          value={value.driverId ?? undefined}
          onChange={(v) => patch({ driverId: v ?? null })}
          allowClear
          showSearch={{ optionFilterProp: 'label' }}
          placeholder="全部司机"
          aria-label="司机"
          disabled={disabled}
          style={{ width: 140 }}
          options={DRIVERS.map((d) => ({ value: d.id, label: d.name }))}
        />

        <Select
          value={value.vehicleId ?? undefined}
          onChange={(v) => patch({ vehicleId: v ?? null })}
          allowClear
          showSearch={{ optionFilterProp: 'label' }}
          placeholder="全部车辆"
          aria-label="车辆"
          disabled={disabled}
          style={{ width: 160 }}
          options={VEHICLES.map((v) => ({ value: v.id, label: v.plate }))}
        />

        <Select
          value={value.status ?? undefined}
          onChange={(v) => patch({ status: (v as TaskStatus) ?? null })}
          allowClear
          placeholder="全部状态"
          aria-label="任务状态"
          disabled={disabled}
          style={{ width: 140 }}
          options={(Object.keys(TASK_STATUS_META) as TaskStatus[]).map((s) => ({
            value: s,
            label: TASK_STATUS_META[s].label,
          }))}
        />

        <Input
          value={value.keyword}
          onChange={(e) => patch({ keyword: e.target.value })}
          allowClear
          prefix={<SearchOutlined />}
          placeholder="任务编号 / 司机 / 车牌 / 备注"
          aria-label="关键字搜索"
          disabled={disabled}
          style={{ width: 260 }}
        />

        <Badge count={active} size="small" color="#1677ff" offset={[-2, 2]}>
          <Button
            icon={<ClearOutlined />}
            onClick={() => onChange({ ...EMPTY_FILTERS })}
            disabled={disabled || active === 0}
          >
            清空筛选
          </Button>
        </Badge>
      </Space>
    </div>
  )
}


