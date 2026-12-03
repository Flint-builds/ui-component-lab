import { useEffect, useMemo, useState } from 'react'
import {
  Banner,
  Button,
  ConfigProvider,
  Empty,
  Space,
  Switch,
  Toast,
  Typography,
} from '@douyinfe/semi-ui'
import { IconAlertTriangle, IconBulb, IconRefresh } from '@douyinfe/semi-icons'
import zhCN from '@douyinfe/semi-ui/lib/es/locale/source/zh_CN'
import { FleetOverview } from './components/FleetOverview'
import { TaskFilters } from './components/TaskFilters'
import { TaskTable } from './components/TaskTable'
import { TaskDrawer } from './components/TaskDrawer'
import { activeFilterCount, EMPTY_FILTERS, type DispatchTask, type TaskFilters as TF } from './data/dispatch'
import { useTasks } from './hooks/useTasks'
import './App.css'

export default function App() {
  const [dark, setDark] = useState(false)
  const [filters, setFilters] = useState<TF>({ ...EMPTY_FILTERS })
  const [selected, setSelected] = useState<DispatchTask | null>(null)
  const { phase, rows, error, lastUpdated, reload, failNext, applyLocalUpdate } = useTasks(filters)

  useEffect(() => {
    document.body.setAttribute('theme-mode', dark ? 'dark' : 'light')
  }, [dark])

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
    Toast.success({ content: `任务 ${task.code} 已标记为已完成` })
  }

  return (
    <ConfigProvider locale={zhCN}>
      <div className={`page ${dark ? 'is-dark' : ''}`}>
        <header className="page-header">
          <div>
            <Typography.Title heading={3} style={{ margin: 0 }}>
              客运调度管理后台
            </Typography.Title>
            <Typography.Text type="tertiary">
              模拟数据演示 · Semi Design 2.105.2 · 不连接任何生产系统
              {lastUpdated ? ` · 更新于 ${lastUpdated.toLocaleTimeString('zh-CN')}` : ''}
            </Typography.Text>
          </div>
          <Space wrap>
            <Button icon={<IconRefresh />} onClick={reload} loading={phase === 'loading'}>
              刷新
            </Button>
            <Button icon={<IconAlertTriangle />} type="danger" theme="light" onClick={failNext}>
              模拟接口失败
            </Button>
            <Space spacing={6}>
              <IconBulb aria-hidden />
              <Switch checked={dark} onChange={setDark} checkedText="深色" uncheckedText="浅色" aria-label="切换深浅主题" />
            </Space>
          </Space>
        </header>

        <FleetOverview />

        <section className="panel" aria-labelledby="task-panel-title">
          <div className="panel-head">
            <Typography.Title heading={4} id="task-panel-title" style={{ margin: 0 }}>
              调度任务列表
            </Typography.Title>
            <Typography.Text type="tertiary">
              {active > 0 ? `已应用 ${active} 个筛选条件` : '未应用筛选条件'}
            </Typography.Text>
          </div>

          <TaskFilters value={filters} onChange={setFilters} disabled={loadingFirst} />

          {/* 结果数量用 aria-live 播报，键盘与读屏用户能感知筛选结果变化 */}
          <p className="sr-live" role="status" aria-live="polite">
            {summary}
          </p>

          {error && rows.length > 0 && (
            <div className="refresh-failed" role="status">
              <Banner
                type="danger"
                closeIcon={null}
                description="刷新失败，当前展示的是上一次成功加载的数据"
              />
              <Button size="small" onClick={reload}>
                重试
              </Button>
            </div>
          )}

          {phase === 'error' && rows.length === 0 ? (
            <div className="error-block" role="alert">
              <Empty
                title="调度服务暂时不可用"
                description={error?.message ?? '请稍后重试'}
                style={{ padding: '32px 0' }}
              />
              <Space>
                <Button theme="solid" type="primary" onClick={reload}>
                  重试
                </Button>
                <Button onClick={() => setFilters({ ...EMPTY_FILTERS })}>清空筛选</Button>
              </Space>
            </div>
          ) : loadingFirst ? (
            <div aria-busy="true" aria-label="任务列表加载中" className="skeleton-block">
              <div className="sk-row" />
              <div className="sk-row" />
              <div className="sk-row" />
              <div className="sk-row" />
              <div className="sk-row" />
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
          <Typography.Text type="tertiary" size="small">
            数据来源：前端模拟（46 条调度任务、8 名司机、6 台车辆）。本页所有数据均为演示用假数据。
          </Typography.Text>
        </footer>

        <TaskDrawer
          task={selected}
          open={selected !== null}
          onClose={() => setSelected(null)}
          onComplete={handleComplete}
        />
      </div>
    </ConfigProvider>
  )
}
