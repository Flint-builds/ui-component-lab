import { Button, Empty, Table, Typography } from '@douyinfe/semi-ui'
import type { ColumnProps } from '@douyinfe/semi-ui/lib/es/table'
import { IconFilter, IconRefresh } from '@douyinfe/semi-icons'
import { driverOf, formatDateTime, vehicleOf, type DispatchTask } from '../data/dispatch'
import { ResourceStatusText, TaskStatusTag } from './StatusBadge'

interface Props {
  rows: DispatchTask[]
  loading: boolean
  filterActive: boolean
  onOpen: (task: DispatchTask) => void
  onClearFilters: () => void
  onReload: () => void
}

export function TaskTable({ rows, loading, filterActive, onOpen, onClearFilters, onReload }: Props) {
  const columns: ColumnProps<DispatchTask>[] = [
    {
      title: '任务编号',
      dataIndex: 'code',
      width: 186,
      fixed: true,
      render: (code: string, row) => (
        <Typography.Text link onClick={() => onOpen(row!)} aria-label={`查看任务 ${code} 详情`}>
          <code style={{ whiteSpace: 'nowrap' }}>{code}</code>
        </Typography.Text>
      ),
    },
    {
      title: '出发时间',
      dataIndex: 'departAt',
      width: 140,
      sorter: (a, b) => String(a?.departAt).localeCompare(String(b?.departAt)),
      render: (iso: string) => formatDateTime(iso),
    },
    {
      title: '线路 / 目的地',
      width: 220,
      render: (_, row) => (
        <div>
          <div>
            {row?.from} → <strong>{row?.to}</strong>
          </div>
          <Typography.Text type="tertiary" size="small">
            {row?.lineCode}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: '司机',
      width: 130,
      render: (_, row) => {
        const d = driverOf(row?.driverId ?? '')
        if (!d) return <Typography.Text type="tertiary">未派单</Typography.Text>
        return (
          <div>
            <div>{d.name}</div>
            <span style={{ fontSize: 12 }}>
              <ResourceStatusText status={d.status} />
            </span>
          </div>
        )
      },
    },
    {
      title: '车辆',
      width: 160,
      render: (_, row) => {
        const v = vehicleOf(row?.vehicleId ?? '')
        if (!v) return <Typography.Text type="tertiary">未派车</Typography.Text>
        return (
          <div>
            <div>{v.plate}</div>
            <Typography.Text type="tertiary" size="small">
              {v.model} · {v.seats} 座
            </Typography.Text>
          </div>
        )
      },
    },
    {
      title: '乘客',
      dataIndex: 'passengers',
      width: 90,
      align: 'right',
      sorter: (a, b) => (a?.passengers ?? 0) - (b?.passengers ?? 0),
      render: (n: number) => `${n} 人`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 116,
      fixed: 'right',
      render: (_, row) => <TaskStatusTag status={row!.status} />,
    },
    {
      title: '操作',
      width: 92,
      fixed: 'right',
      render: (_, row) => (
        <Button theme="borderless" size="small" onClick={() => onOpen(row!)} aria-label={`打开任务 ${row?.code} 详情抽屉`}>
          详情
        </Button>
      ),
    },
  ]

  return (
    <Table<DispatchTask>
      rowKey="id"
      size="middle"
      loading={loading}
      columns={columns}
      dataSource={rows}
      scroll={{ x: 1000 }}
      empty={
        <Empty
          title={filterActive ? '当前筛选条件下没有任务' : '暂无调度任务'}
          description={
            filterActive ? (
              <Button size="small" icon={<IconFilter />} onClick={onClearFilters}>
                清空筛选条件
              </Button>
            ) : (
              <Button size="small" icon={<IconRefresh />} onClick={onReload}>
                重新加载
              </Button>
            )
          }
        />
      }
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        pageSizeOpts: [10, 20, 50],
        showTotal: true,
      }}
    />
  )
}
