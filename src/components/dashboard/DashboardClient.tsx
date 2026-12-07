'use client'

import Link from 'next/link'
import {
  FileText, MessageSquare, Settings,
  TrendingUp, Users, Star, Clock
} from 'lucide-react'

interface Props {
  contactCount: number
  projectCount: number
  userName: string
}

const quickLinks = [
  { icon: FolderIcon, label: 'My Projects', href: '/dashboard/projects', desc: 'View all active projects' },
  { icon: MsgIcon,    label: 'Messages',    href: '/dashboard/messages', desc: 'Client communications'   },
  { icon: SetIcon,    label: 'Settings',    href: '/dashboard/settings', desc: 'Account preferences'     },
]

// tiny inline icon wrappers to avoid serialization issues
function FolderIcon() { return <FileText size={13} style={{ color: 'var(--fg2)' }} /> }
function MsgIcon()    { return <MessageSquare size={13} style={{ color: 'var(--fg2)' }} /> }
function SetIcon()    { return <Settings size={13} style={{ color: 'var(--fg2)' }} /> }

const activityItems = [
  { Icon: MessageSquare, text: 'New contact form submission', time: '2m ago',  color: '#4f7cff' },
  { Icon: FileText,      text: 'Project milestone completed',  time: '1h ago',  color: '#00c87a' },
  { Icon: Star,          text: 'New 5-star client review',     time: '3h ago',  color: '#f5a623' },
  { Icon: Users,         text: 'New client onboarded',         time: '1d ago',  color: '#a259ff' },
  { Icon: Clock,         text: 'Project deadline approaching',  time: '2d ago',  color: '#ff6b9d' },
]

export function DashboardClient({ contactCount, projectCount, userName }: Props) {
  const statCards = [
    { Icon: FileText,   label: 'Total Contacts',  value: contactCount, color: '#4f7cff', change: '+12%' },
    { Icon: TrendingUp, label: 'Active Projects',  value: projectCount, color: '#00c87a', change: '+3'  },
    { Icon: Users,      label: 'Happy Clients',    value: 30,           color: '#a259ff', change: '+5'  },
    { Icon: Star,       label: 'Satisfaction',     value: '99%',        color: '#f5a623', change: '→'   },
  ]

  return (
    <div>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        flexWrap: 'wrap', gap: 20, marginBottom: 40,
        borderBottom: '1px solid var(--border)', paddingBottom: 24
      }}>
        <div>
          <div className="section-label" style={{ marginBottom: 10 }}>Dashboard</div>
          <h1 style={{
            fontFamily: "'Bebas Neue',sans-serif",
            fontSize: 'clamp(32px,5vw,60px)',
            textTransform: 'uppercase', color: 'var(--fg)', lineHeight: 0.95
          }}>
            Welcome Back,<br />
            <span style={{
              WebkitTextFillColor: 'transparent',
              WebkitTextStroke: '1px rgba(255,255,255,0.25)'
            }}>
              {userName}
            </span>
          </h1>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 14px', border: '1px solid var(--border)', background: 'var(--bg2)'
        }}>
          <div style={{
            width: 7, height: 7, borderRadius: '50%',
            background: '#00c87a', boxShadow: '0 0 7px rgba(0,200,122,0.5)'
          }} />
          <span style={{
            fontFamily: "'Space Mono',monospace",
            fontSize: 9, letterSpacing: '0.12em', color: 'var(--fg2)'
          }}>SYSTEM ONLINE</span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="dash-stats-grid" style={{ marginBottom: 40 }}>
        {statCards.map(({ Icon, label, value, color, change }) => (
          <div key={label} className="dash-stat-card" style={{ padding: '18px 20px' }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'flex-start', marginBottom: 14
            }}>
              <Icon size={15} style={{ color }} />
              <span style={{
                fontFamily: "'Space Mono',monospace",
                fontSize: 9, color: '#00c87a', letterSpacing: '0.1em'
              }}>{change}</span>
            </div>
            <div style={{
              fontFamily: "'Bebas Neue',sans-serif",
              fontSize: 40, color: 'var(--fg)', lineHeight: 1, marginBottom: 5
            }}>{value}</div>
            <div style={{
              fontFamily: "'Space Mono',monospace", fontSize: 8,
              letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--fg3)'
            }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Two-col: quick links + activity */}
      <div className="dash-two-col">

        {/* Quick links */}
        <div>
          <h2 style={{
            fontFamily: "'Bebas Neue',sans-serif",
            fontSize: 26, color: 'var(--fg)', marginBottom: 20
          }}>Quick Access</h2>
          <div style={{ border: '1px solid var(--border)' }}>
            {quickLinks.map(({ icon: IconComp, label, href, desc }, i) => (
              <Link
                key={label}
                href={href}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '16px 18px',
                  borderBottom: i < quickLinks.length - 1
                    ? '1px solid var(--border)' : 'none',
                  textDecoration: 'none', transition: 'background 0.2s'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.025)' }}
                onMouseLeave={e => { e.currentTarget.style.background = '' }}
              >
                <div style={{
                  width: 34, height: 34, border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <IconComp />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: 'var(--fg)', fontWeight: 600, fontSize: 14 }}>{label}</div>
                  <div style={{ color: 'var(--fg3)', fontSize: 12, marginTop: 2 }}>{desc}</div>
                </div>
                <span style={{ color: 'var(--fg3)', fontSize: 14, flexShrink: 0 }}>→</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div>
          <h2 style={{
            fontFamily: "'Bebas Neue',sans-serif",
            fontSize: 26, color: 'var(--fg)', marginBottom: 20
          }}>Recent Activity</h2>
          <div style={{ border: '1px solid var(--border)' }}>
            {activityItems.map(({ Icon, text, time, color }, i) => (
              <div
                key={i}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '13px 18px',
                  borderBottom: i < activityItems.length - 1
                    ? '1px solid var(--border)' : 'none'
                }}
              >
                <div style={{
                  width: 28, height: 28,
                  background: `${color}15`,
                  border: `1px solid ${color}30`,
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0
                }}>
                  <Icon size={11} style={{ color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    color: 'var(--fg2)', fontSize: 13,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                  }}>{text}</div>
                </div>
                <span style={{
                  fontFamily: "'Space Mono',monospace",
                  fontSize: 9, color: 'var(--fg3)',
                  whiteSpace: 'nowrap', flexShrink: 0
                }}>{time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
