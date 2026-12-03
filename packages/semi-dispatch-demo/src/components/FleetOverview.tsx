import { Card, Col, Row, Typography } from '@douyinfe/semi-ui'
import { IconAlertCircle, IconClock, IconPlay, IconUserGroup } from '@douyinfe/semi-icons'
import { fleetSummary } from '../data/dispatch'

/**
 * 司机与车辆状态总览。
 * 每个数字都带文字标签和图标，颜色只是辅助；读者不靠色觉也能分辨。
 */
export function FleetOverview() {
  const { drivers, vehicles } = fleetSummary()

  const items = [
    {
      key: 'available',
      label: '可用',
      icon: <IconUserGroup />,
      color: 'var(--semi-color-success)',
      value: `${drivers.available} / ${vehicles.available}`,
    },
    {
      key: 'driving',
      label: '执行中',
      icon: <IconPlay />,
      color: 'var(--semi-color-primary)',
      value: `${drivers.driving} / ${vehicles.driving}`,
    },
    {
      key: 'resting',
      label: '休息',
      icon: <IconClock />,
      color: 'var(--semi-color-text-2)',
      value: `${drivers.resting} / ${vehicles.resting}`,
    },
    {
      key: 'abnormal',
      label: '异常',
      icon: <IconAlertCircle />,
      color: 'var(--semi-color-danger)',
      value: `${drivers.abnormal} / ${vehicles.abnormal}`,
    },
  ]

  return (
    <section aria-label="司机与车辆状态总览">
      <Row gutter={[12, 12]}>
        {items.map((item) => (
          <Col key={item.key} xs={12} sm={12} md={6}>
            <Card bodyStyle={{ padding: '12px 16px' }} shadows="hover">
              <Typography.Text type="tertiary" size="small">
                <span aria-hidden style={{ color: item.color, marginRight: 6, display: 'inline-flex' }}>
                  {item.icon}
                </span>
                {item.label}
              </Typography.Text>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
                <span style={{ fontSize: 22, fontWeight: 600, color: item.color }}>{item.value}</span>
                <Typography.Text type="tertiary" size="small">
                  司机 / 车辆
                </Typography.Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
      <p className="fleet-note">可用 / 执行中 / 休息 / 异常：状态同时以文字与图标呈现，不单独依赖颜色。</p>
    </section>
  )
}
