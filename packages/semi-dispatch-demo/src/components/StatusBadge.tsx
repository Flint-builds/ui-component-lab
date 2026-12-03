import { IconAlertCircle, IconClock, IconMinusCircle, IconPlay, IconTick, IconTickCircle } from '@douyinfe/semi-icons'
import { Tag } from '@douyinfe/semi-ui'
import type { TagColor } from '@douyinfe/semi-ui/lib/es/tag/interface'
import { RESOURCE_STATUS_META, TASK_STATUS_META, type ResourceStatus, type TaskStatus } from '../data/dispatch'

const TASK_COLOR: Record<TaskStatus, TagColor> = {
  pending: 'orange',
  assigned: 'blue',
  running: 'cyan',
  completed: 'green',
  cancelled: 'grey',
  abnormal: 'red',
}

const TASK_ICON: Record<TaskStatus, React.ReactNode> = {
  pending: <IconClock size="small" />,
  assigned: <IconTick size="small" />,
  running: <IconPlay size="small" />,
  completed: <IconTickCircle size="small" />,
  cancelled: <IconMinusCircle size="small" />,
  abnormal: <IconAlertCircle size="small" />,
}

/** 状态标签：图标 + 文字 + 颜色三重编码，不依赖颜色单独传达信息 */
export function TaskStatusTag({ status }: { status: TaskStatus }) {
  return (
    <Tag color={TASK_COLOR[status]} size="large">
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        {TASK_ICON[status]}
        {TASK_STATUS_META[status].label}
      </span>
    </Tag>
  )
}

const RESOURCE_ICON: Record<ResourceStatus, React.ReactNode> = {
  available: <IconTickCircle size="small" style={{ color: 'var(--semi-color-success)' }} />,
  driving: <IconPlay size="small" style={{ color: 'var(--semi-color-primary)' }} />,
  resting: <IconClock size="small" style={{ color: 'var(--semi-color-text-2)' }} />,
  abnormal: <IconAlertCircle size="small" style={{ color: 'var(--semi-color-danger)' }} />,
}

export function ResourceStatusText({ status }: { status: ResourceStatus }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
      {RESOURCE_ICON[status]}
      {RESOURCE_STATUS_META[status].label}
    </span>
  )
}

