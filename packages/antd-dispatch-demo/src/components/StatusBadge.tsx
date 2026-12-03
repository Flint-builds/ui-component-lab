import { CheckCircleFilled, ClockCircleFilled, CloseCircleFilled, ExclamationCircleFilled, MinusCircleFilled, SyncOutlined } from '@ant-design/icons'
import { Tag } from 'antd'
import { RESOURCE_STATUS_META, TASK_STATUS_META, type ResourceStatus, type TaskStatus } from '../data/dispatch'

const TASK_ICON: Record<TaskStatus, React.ReactNode> = {
  pending: <ClockCircleFilled />,
  assigned: <SyncOutlined spin={false} />,
  running: <SyncOutlined spin />,
  completed: <CheckCircleFilled />,
  cancelled: <MinusCircleFilled />,
  abnormal: <ExclamationCircleFilled />,
}

/** 状态标签：图标 + 文字 + 颜色三重编码，不依赖颜色单独传达信息 */
export function TaskStatusTag({ status }: { status: TaskStatus }) {
  const meta = TASK_STATUS_META[status]
  return (
    <Tag color={meta.tone} icon={TASK_ICON[status]} style={{ marginInlineEnd: 0 }}>
      {meta.label}
    </Tag>
  )
}

const RESOURCE_ICON: Record<ResourceStatus, React.ReactNode> = {
  available: <CheckCircleFilled />,
  driving: <SyncOutlined />,
  resting: <ClockCircleFilled />,
  abnormal: <CloseCircleFilled />,
}

export function ResourceStatusText({ status }: { status: ResourceStatus }) {
  const meta = RESOURCE_STATUS_META[status]
  const color = status === 'abnormal' ? '#ff4d4f' : status === 'available' ? '#52c41a' : undefined
  return (
    <span style={{ color, whiteSpace: 'nowrap' }}>
      {RESOURCE_ICON[status]}
      <span style={{ marginInlineStart: 4 }}>{meta.label}</span>
    </span>
  )
}
