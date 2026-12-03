import { useMemo, useState } from 'react'
import { Alert, App as AntApp, Button, ConfigProvider, Layout, Result, Skeleton, Space, Switch, Typography, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { BulbOutlined, ReloadOutlined, ThunderboltOutlined, WarningOutlined } from '@ant-design/icons'
import { FleetOverview } from './components/FleetOverview'
import { TaskFilters } from './components/TaskFilters'
import { TaskTable } from './components/TaskTable'
import { TaskDrawer } from './components/TaskDrawer'
import { activeFilterCount, EMPTY_FILTERS, type DispatchTask, type TaskFilters as TF } from './data/dispatch'
import { useTasks } from './hooks/useTasks'
import './App.css'

interface PageProps {
  dark: boolean
  onToggleDark: (next: boolean) => void
}

function DispatchPage({ dark, onToggleDark }: PageProps) {
  const { message } = AntApp.useApp()
  const [filters, setFilters] = useState<TF>({ ...EMPTY_FILTERS })
  const [selected, setSelected] = useState<DispatchTask | null>(null)
  const { phase, rows, error, lastUpdated, reload, failNext, applyLocalUpdate } = useTasks(filters)

  const active = activeFilterCount(filters)
  const loadingFirst = phase === 'loading' && rows.length === 0
  const summary = useMemo(() => {
    if (phase === 'loading') return '正在加载调度任务…'
    if (phase === 'error') return '调度任务加载失败'
    return `共筛选出 ${rows.length} 条任务`
  }, [phase, rows.length])

  const handleComplete = (task: DispatchTask) => {
    applyLocalUpdate(task.id, { status: 'completed' })
    setSelected(null)
    message.success(`任务 ${task.code} 已标记为已完成`)
  }

  return (
    <Layout className="page" style={{ background: 'transparent' }}>
      <header className="page-header">
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>
            客运调度管理后台
          </Typography.Title>
          <Typography.Text type="secondary">
            模拟数据演示 · Ant Design 6.7.2 · 不连接任何生产系统
            {lastUpdated ? ` · 更新于 ${lastUpdated.toLocaleTimeString('zh-CN')}` : ''}
          </Typography.Text>
        </div>
        <Space wrap>
          <Button icon={<ReloadOutlined />} onClick={reload} loading={phase === 'loading'}>
            刷新
          </Button>
          <Button icon={<WarningOutlined />} onClick={failNext} danger>
            模拟接口失败
          </Button>
          <Space size={6}>
            <BulbOutlined aria-hidden />
            <Switch
              checked={dark}
              onChange={onToggleDark}
              checkedChildren="深色"
              unCheckedChildren="浅色"
              aria-label="切换深浅主题"
            />
          </Space>
        </Space>
      </header>

      <FleetOverview />

      <section className="panel" aria-labelledby="task-panel-title">
        <div className="panel-head">
          <Typography.Title level={4} id="task-panel-title" style={{ margin: 0 }}>
            调度任务列表
          </Typography.Title>
          <Typography.Text type="secondary">
            {active > 0 ? `已应用 ${active} 个筛选条件` : '未应用筛选条件'}
          </Typography.Text>
        </div>

        <TaskFilters value={filters} onChange={setFilters} disabled={loadingFirst} />

        {/* 结果数量用 aria-live 播报，键盘与读屏用户能感知筛选结果变化 */}
        <p className="sr-live" role="status" aria-live="polite">
          {summary}
        </p>

        {error && rows.length > 0 && (
          <Alert
            type="error"
            showIcon
            style={{ marginBottom: 12 }}
            title="刷新失败，当前展示的是上一次成功加载的数据"
            action={
              <Button size="small" onClick={reload}>
                重试
              </Button>
            }
          />
        )}

        {phase === 'error' && rows.length === 0 ? (
          <Result
            status="warning"
            icon={<ThunderboltOutlined />}
            title="调度服务暂时不可用"
            subTitle={error?.message ?? '请稍后重试'}
            extra={
              <Space>
                <Button type="primary" onClick={reload}>
                  重试
                </Button>
                <Button onClick={() => setFilters({ ...EMPTY_FILTERS })}>清空筛选</Button>
              </Space>
            }
          />
        ) : loadingFirst ? (
          <div aria-busy="true" aria-label="任务列表加载中">
            <Skeleton active paragraph={{ rows: 8 }} />
          </div>
        ) : (
          <TaskTable
            rows={rows}
            loading={phase === 'loading'}
            filterActive={active > 0}
            onOpen={(task) => setSelected(task)}
            onClearFilters={() => setFilters({ ...EMPTY_FILTERS })}
            onReload={reload}
          />
        )}
      </section>

      <footer className="page-footer">
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          数据来源：前端模拟（46 条调度任务、8 名司机、6 台车辆）。本页所有数据均为演示用假数据。
        </Typography.Text>
      </footer>

      <TaskDrawer
        task={selected}
        open={selected !== null}
        onClose={() => setSelected(null)}
        onComplete={handleComplete}
      />
    </Layout>
  )
}

export default function App() {
  const [dark, setDark] = useState(false)
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: { borderRadius: 8, colorPrimary: '#1677ff', fontSize: 14 },
      }}
    >
      <AntApp>
        <div className={`app-root ${dark ? 'is-dark' : ''}`}>
          <DispatchPage dark={dark} onToggleDark={setDark} />
        </div>
      </AntApp>
    </ConfigProvider>
  )
}

