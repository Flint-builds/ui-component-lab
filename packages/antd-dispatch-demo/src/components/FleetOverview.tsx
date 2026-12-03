import { Card, Col, Row, Statistic } from 'antd'
import { ClockCircleOutlined, CloseCircleOutlined, PlayCircleOutlined, TeamOutlined } from '@ant-design/icons'
import { fleetSummary, RESOURCE_STATUS_META } from '../data/dispatch'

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
      icon: <TeamOutlined />,
      color: '#52c41a',
      value: `${drivers.available} / ${vehicles.available}`,
      hint: '司机 / 车辆',
    },
    {
      key: 'driving',
      label: '执行中',
      icon: <PlayCircleOutlined />,
      color: '#1677ff',
      value: `${drivers.driving} / ${vehicles.driving}`,
      hint: '司机 / 车辆',
    },
    {
      key: 'resting',
      label: '休息',
      icon: <ClockCircleOutlined />,
      color: '#8c8c8c',
      value: `${drivers.resting} / ${vehicles.resting}`,
      hint: '司机 / 车辆',
    },
    {
      key: 'abnormal',
      label: '异常',
      icon: <CloseCircleOutlined />,
      color: '#ff4d4f',
      value: `${drivers.abnormal} / ${vehicles.abnormal}`,
      hint: '司机 / 车辆',
    },
  ]

  return (
    <section aria-label="司机与车辆状态总览">
      <Row gutter={[12, 12]}>
        {items.map((item) => (
          <Col key={item.key} xs={12} sm={12} md={6}>
            <Card size="small" variant="borderless" styles={{ body: { padding: '12px 16px' } }}>
              <Statistic
                title={
                  <span>
                    <span aria-hidden style={{ color: item.color, marginInlineEnd: 6 }}>
                      {item.icon}
                    </span>
                    {item.label}
                  </span>
                }
                value={item.value}
                suffix={<span style={{ fontSize: 12, color: '#8c8c8c' }}>{item.hint}</span>}
                styles={{ content: { fontSize: 22, color: item.color } }}
              />
            </Card>
          </Col>
        ))}
      </Row>
      <p className="fleet-note">
        {Object.entries(RESOURCE_STATUS_META)
          .map(([, meta]) => meta.label)
          .join(' / ')}
        ：状态同时以文字与图标呈现，不单独依赖颜色。
      </p>
    </section>
  )
}

