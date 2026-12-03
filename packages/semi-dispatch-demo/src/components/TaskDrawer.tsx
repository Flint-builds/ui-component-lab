import { Button, Descriptions, Empty, SideSheet, Space, Table, Tag, Timeline, Typography } from '@douyinfe/semi-ui'
import { IconTickCircle } from '@douyinfe/semi-icons'
import { driverOf, formatDateTime, TASK_STATUS_META, vehicleOf, type DispatchTask } from '../data/dispatch'
import { ResourceStatusText, TaskStatusTag } from './StatusBadge'

interface Props {
  task: DispatchTask | null
  open: boolean
  onClose: () => void
  onComplete: (task: DispatchTask) => void
}

/** 任务详情抽屉（Semi 的对应组件是 SideSheet）：基本信息、司机车辆、时间节点、操作记录 */
export function TaskDrawer({ task, open, onClose, onComplete }: Props) {
  const driver = task ? driverOf(task.driverId) : undefined
  const vehicle = task ? vehicleOf(task.vehicleId) : undefined
  const canComplete = !!task && task.status !== 'completed' && task.status !== 'cancelled'

  return (
    <SideSheet
      title={task ? `任务详情 · ${task.code}` : '任务详情'}
      placement="right"
      width={560}
      visible={open}
      onCancel={onClose}
      closeOnEsc
      maskClosable
      footer={
        task ? (
          <Space style={{ float: 'right' }}>
            <Button onClick={onClose}>关闭</Button>
            <Button
              theme="solid"
              type="primary"
              icon={<IconTickCircle />}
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
        <Empty title="没有选中的任务" description="从左侧列表选择一条任务查看详情" />
      ) : (
        <Space vertical spacing={20} style={{ width: '100%' }}>
          <section aria-label="任务基本信息">
            <Descriptions
              column={2}
              data={[
                { key: '任务编号', value: <code>{task.code}</code> },
                { key: '状态', value: <TaskStatusTag status={task.status} /> },
                { key: '出发时间', value: formatDateTime(task.departAt) },
                { key: '乘客人数', value: `${task.passengers} 人` },
                { key: '线路', value: task.lineCode },
                { key: '起点', value: task.from },
                { key: '终点', value: task.to },
                { key: '备注', value: task.remark || <Typography.Text type="tertiary">无</Typography.Text> },
              ]}
            />
          </section>

          <section aria-label="司机与车辆信息">
            <Typography.Title heading={5} style={{ marginBottom: 8 }}>
              司机与车辆
            </Typography.Title>
            <Descriptions
              column={2}
              data={[
                {
                  key: '司机',
                  value: driver ? `${driver.name}（${driver.id}）` : <Typography.Text type="tertiary">未派单</Typography.Text>,
                },
                { key: '司机状态', value: driver ? <ResourceStatusText status={driver.status} /> : '—' },
                { key: '联系电话', value: driver?.phone ?? '—' },
                { key: '驾龄', value: driver ? `${driver.yearsOfService} 年` : '—' },
                {
                  key: '车辆',
                  value: vehicle ? vehicle.plate : <Typography.Text type="tertiary">未派车</Typography.Text>,
                },
                { key: '车型', value: vehicle ? `${vehicle.model} · ${vehicle.seats} 座` : '—' },
              ]}
            />
          </section>

          <section aria-label="任务时间节点">
            <Typography.Title heading={5} style={{ marginBottom: 8 }}>
              时间节点
            </Typography.Title>
            <Timeline>
              {task.timeline.map((t) => (
                <Timeline.Item
                  key={t.label}
                  time={formatDateTime(t.at)}
                  type={t.done ? 'success' : 'default'}
                  dot={t.done ? <IconTickCircle /> : undefined}
                >
                  {t.label} <Tag color={t.done ? 'green' : 'grey'}>{t.done ? '已完成' : '待执行'}</Tag>
                </Timeline.Item>
              ))}
            </Timeline>
          </section>

          <section aria-label="操作记录">
            <Typography.Title heading={5} style={{ marginBottom: 8 }}>
              操作记录
            </Typography.Title>
            <Table
              size="small"
              rowKey={(r) => `${r?.at ?? ''}${r?.action ?? ''}`}
              pagination={false}
              dataSource={[...task.logs].reverse()}
              columns={[
                { title: '时间', dataIndex: 'at', width: 150, render: (v: string) => formatDateTime(v) },
                { title: '操作人', dataIndex: 'operator', width: 120 },
                { title: '动作', dataIndex: 'action' },
              ]}
              empty={<Empty title="暂无操作记录" description="" />}
            />
          </section>

          <Typography.Text type="tertiary" size="small">
            当前状态：{TASK_STATUS_META[task.status].label}。本页所有数据均为模拟数据。
          </Typography.Text>
        </Space>
      )}
    </SideSheet>
  )
}
