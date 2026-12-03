import { Button, Descriptions, Drawer, Empty, Space, Table, Tag, Timeline, Typography } from 'antd'
import { CheckCircleOutlined, FlagOutlined } from '@ant-design/icons'
import { driverOf, formatDateTime, TASK_STATUS_META, vehicleOf, type DispatchTask } from '../data/dispatch'
import { ResourceStatusText, TaskStatusTag } from './StatusBadge'

interface Props {
  task: DispatchTask | null
  open: boolean
  onClose: () => void
  onComplete: (task: DispatchTask) => void
}

/** 任务详情抽屉：基本信息、司机车辆、时间节点、操作记录 */
export function TaskDrawer({ task, open, onClose, onComplete }: Props) {
  const driver = task ? driverOf(task.driverId) : undefined
  const vehicle = task ? vehicleOf(task.vehicleId) : undefined
  const canComplete = task && task.status !== 'completed' && task.status !== 'cancelled'

  return (
    <Drawer
      title={task ? `任务详情 · ${task.code}` : '任务详情'}
      placement="right"
      size={560}
      open={open}
      onClose={onClose}
      destroyOnHidden
      footer={
        task ? (
          <Space style={{ float: 'right' }}>
            <Button onClick={onClose}>关闭</Button>
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              disabled={!canComplete}
              onClick={() => onComplete(task)}
            >
              {canComplete ? '标记已完成' : '任务已结束'}
            </Button>
          </Space>
        ) : null
      }
    >
      {!task ? (
        <Empty description="没有选中的任务" />
      ) : (
        <Space orientation="vertical" size={20} style={{ width: '100%' }}>
          <section aria-label="任务基本信息">
            <Descriptions column={2} size="small" bordered>
              <Descriptions.Item label="任务编号" span={2}>
                <code>{task.code}</code>
              </Descriptions.Item>
              <Descriptions.Item label="出发时间">{formatDateTime(task.departAt)}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <TaskStatusTag status={task.status} />
              </Descriptions.Item>
              <Descriptions.Item label="线路">{task.lineCode}</Descriptions.Item>
              <Descriptions.Item label="乘客人数">{task.passengers} 人</Descriptions.Item>
              <Descriptions.Item label="起点">{task.from}</Descriptions.Item>
              <Descriptions.Item label="终点">{task.to}</Descriptions.Item>
              <Descriptions.Item label="备注" span={2}>
                {task.remark || <Typography.Text type="secondary">无</Typography.Text>}
              </Descriptions.Item>
            </Descriptions>
          </section>

          <section aria-label="司机与车辆信息">
            <Typography.Title level={5} style={{ marginBottom: 8 }}>
              司机与车辆
            </Typography.Title>
            <Descriptions column={2} size="small" bordered>
              <Descriptions.Item label="司机">
                {driver ? `${driver.name}（${driver.id}）` : <Typography.Text type="secondary">未派单</Typography.Text>}
              </Descriptions.Item>
              <Descriptions.Item label="司机状态">
                {driver ? <ResourceStatusText status={driver.status} /> : '—'}
              </Descriptions.Item>
              <Descriptions.Item label="联系电话">{driver?.phone ?? '—'}</Descriptions.Item>
              <Descriptions.Item label="驾龄">{driver ? `${driver.yearsOfService} 年` : '—'}</Descriptions.Item>
              <Descriptions.Item label="车辆">
                {vehicle ? vehicle.plate : <Typography.Text type="secondary">未派车</Typography.Text>}
              </Descriptions.Item>
              <Descriptions.Item label="车型">{vehicle ? `${vehicle.model} · ${vehicle.seats} 座` : '—'}</Descriptions.Item>
            </Descriptions>
          </section>

          <section aria-label="任务时间节点">
            <Typography.Title level={5} style={{ marginBottom: 8 }}>
              时间节点
            </Typography.Title>
            <Timeline
              items={task.timeline.map((t) => ({
                color: t.done ? 'green' : 'gray',
                dot: t.done ? <CheckCircleOutlined /> : <FlagOutlined />,
                children: (
                  <div>
                    <div>
                      {t.label}{' '}
                      <Tag color={t.done ? 'success' : 'default'}>{t.done ? '已完成' : '待执行'}</Tag>
                    </div>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      {formatDateTime(t.at)}
                    </Typography.Text>
                  </div>
                ),
              }))}
            />
          </section>

          <section aria-label="操作记录">
            <Typography.Title level={5} style={{ marginBottom: 8 }}>
              操作记录
            </Typography.Title>
            <Table
              size="small"
              rowKey={(r) => r.at + r.action}
              pagination={false}
              dataSource={[...task.logs].reverse()}
              columns={[
                { title: '时间', dataIndex: 'at', width: 150, render: (v: string) => formatDateTime(v) },
                { title: '操作人', dataIndex: 'operator', width: 120 },
                { title: '动作', dataIndex: 'action' },
              ]}
              locale={{ emptyText: '暂无操作记录' }}
            />
          </section>

          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            当前状态：{TASK_STATUS_META[task.status].label}。本页所有数据均为模拟数据。
          </Typography.Text>
        </Space>
      )}
    </Drawer>
  )
}


