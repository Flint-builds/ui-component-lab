import { Button, Empty, Table, Tooltip, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { FilterOutlined, ReloadOutlined } from '@ant-design/icons'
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
  const columns: ColumnsType<DispatchTask> = [
    {
      title: '任务编号',
      dataIndex: 'code',
      key: 'code',
      width: 186,
      fixed: 'left',
      render: (code: string, row) => (
        <Typography.Link onClick={() => onOpen(row)} aria-label={`查看任务 ${code} 详情`}>
          <code style={{ whiteSpace: 'nowrap' }}>{code}</code>
        </Typography.Link>
      ),
    },
    {
      title: '出发时间',
      dataIndex: 'departAt',
      key: 'departAt',
      width: 140,
      sorter: (a, b) => a.departAt.localeCompare(b.departAt),
      render: (iso: string) => formatDateTime(iso),
    },
    {
      title: '线路 / 目的地',
      key: 'route',
      width: 220,
      render: (_, row) => (
        <div>
          <div>
            {row.from} → <strong>{row.to}</strong>
          </div>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {row.lineCode}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: '司机',
      key: 'driver',
      width: 130,
      render: (_, row) => {
        const d = driverOf(row.driverId)
        if (!d) return <Typography.Text type="secondary">未派单</Typography.Text>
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
      key: 'vehicle',
      width: 160,
      responsive: ['md'],
      render: (_, row) => {
        const v = vehicleOf(row.vehicleId)
        if (!v) return <Typography.Text type="secondary">未派车</Typography.Text>
        return (
          <div>
            <div>{v.plate}</div>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {v.model} · {v.seats} 座
            </Typography.Text>
          </div>
        )
      },
    },
    {
      title: '乘客',
      dataIndex: 'passengers',
      key: 'passengers',
      width: 90,
      align: 'right',
      sorter: (a, b) => a.passengers - b.passengers,
      render: (n: number) => `${n} 人`,
      responsive: ['sm'],
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 116,
      fixed: 'right',
      render: (_, row) => <TaskStatusTag status={row.status} />,
    },
    {
      title: '操作',
      key: 'actions',
      width: 92,
      fixed: 'right',
      render: (_, row) => (
        <Button type="link" size="small" onClick={() => onOpen(row)} aria-label={`打开任务 ${row.code} 详情抽屉`}>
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
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        pageSizeOptions: [10, 20, 50],
        showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条 / 共 ${total} 条`,
        position: ['bottomRight'],
      }}
      locale={{
        emptyText: (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div>
                <div style={{ marginBottom: 8 }}>{filterActive ? '当前筛选条件下没有任务' : '暂无调度任务'}</div>
                {filterActive ? (
                  <Button size="small" icon={<FilterOutlined />} onClick={onClearFilters}>
                    清空筛选条件
                  </Button>
                ) : (
                  <Tooltip title="重新从调度服务拉取">
                    <Button size="small" icon={<ReloadOutlined />} onClick={onReload}>
                      重新加载
                    </Button>
                  </Tooltip>
                )}
              </div>
            }
          />
        ),
      }}
    />
  )
}
