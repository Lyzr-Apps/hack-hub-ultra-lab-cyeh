'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import {
  FiSearch,
  FiMapPin,
  FiGlobe,
  FiNavigation,
  FiList,
  FiCrosshair,
  FiExternalLink,
  FiChevronDown,
  FiChevronUp,
  FiX,
  FiCalendar,
  FiLoader,
  FiAlertCircle,
  FiZap,
  FiFilter,
  FiActivity,
} from 'react-icons/fi'

// ─── Constants ─────────────────────────────────────────────────────
const AGENT_ID = '699ebbbf8ea4061304f00de6'

const DOMAIN_OPTIONS = [
  'General',
  'Web Dev',
  'Mobile',
  'AI/ML',
  'Blockchain/Web3',
  'Hardware/IoT',
  'Gaming',
  'Healthcare',
  'Fintech',
  'Social Impact',
  'Cybersecurity',
]

const DOMAIN_COLORS: Record<string, string> = {
  'General': '#f59e0b',
  'Web Dev': '#3b82f6',
  'Mobile': '#8b5cf6',
  'AI/ML': '#ef4444',
  'Blockchain/Web3': '#10b981',
  'Hardware/IoT': '#f97316',
  'Gaming': '#ec4899',
  'Healthcare': '#14b8a6',
  'Fintech': '#6366f1',
  'Social Impact': '#84cc16',
  'Cybersecurity': '#64748b',
}

// ─── Theme ─────────────────────────────────────────────────────────
const THEME_VARS: React.CSSProperties & Record<string, string> = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 15%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 45%',
  '--border': '30 35% 88%',
  '--input': '30 30% 80%',
  '--ring': '24 95% 53%',
  '--destructive': '0 84% 60%',
}

// ─── Types ─────────────────────────────────────────────────────────
interface Hackathon {
  event_name: string
  start_date: string
  end_date: string
  location: string
  is_online: boolean
  domains: string[]
  registration_url: string
  description: string
  relevance_score: number
}

interface HackathonSearchResult {
  nearby_relevant: Hackathon[]
  online_relevant: Hackathon[]
  far_relevant: Hackathon[]
  others: Hackathon[]
  user_location: string
  selected_domains: string[]
  total_results: number
}

// ─── Sample Data ───────────────────────────────────────────────────
const SAMPLE_DATA: HackathonSearchResult = {
  nearby_relevant: [
    {
      event_name: 'HackSF 2026',
      start_date: 'Mar 15, 2026',
      end_date: 'Mar 17, 2026',
      location: 'San Francisco, CA',
      is_online: false,
      domains: ['AI/ML', 'Web Dev', 'Healthcare'],
      registration_url: 'https://mlh.io',
      description: 'A 48-hour hackathon bringing together innovators to build cutting-edge AI solutions for healthcare challenges. Hosted at the Moscone Center with mentors from top tech companies.',
      relevance_score: 95,
    },
    {
      event_name: 'Bay Area Health Hack',
      start_date: 'Apr 5, 2026',
      end_date: 'Apr 6, 2026',
      location: 'Oakland, CA',
      is_online: false,
      domains: ['Healthcare', 'AI/ML'],
      registration_url: 'https://mlh.io',
      description: 'Join 300+ hackers to prototype solutions that tackle pressing healthcare accessibility issues using machine learning and modern web technologies.',
      relevance_score: 88,
    },
  ],
  online_relevant: [
    {
      event_name: 'Global AI Challenge 2026',
      start_date: 'Mar 22, 2026',
      end_date: 'Mar 24, 2026',
      location: 'Online',
      is_online: true,
      domains: ['AI/ML', 'Social Impact'],
      registration_url: 'https://mlh.io',
      description: 'A worldwide online hackathon focused on using artificial intelligence for social good. Prizes totaling $50,000 with workshops from industry experts.',
      relevance_score: 92,
    },
    {
      event_name: 'Web3 Build Sprint',
      start_date: 'Apr 12, 2026',
      end_date: 'Apr 14, 2026',
      location: 'Online',
      is_online: true,
      domains: ['Blockchain/Web3', 'Fintech'],
      registration_url: 'https://mlh.io',
      description: 'Explore decentralized applications and blockchain technology in this immersive 48-hour online hackathon. Build the future of finance.',
      relevance_score: 78,
    },
    {
      event_name: 'DevConnect Virtual Hack',
      start_date: 'May 1, 2026',
      end_date: 'May 3, 2026',
      location: 'Online',
      is_online: true,
      domains: ['Web Dev', 'Mobile', 'General'],
      registration_url: 'https://mlh.io',
      description: 'An inclusive virtual hackathon for developers of all skill levels. Build web and mobile apps with React, Flutter, and more.',
      relevance_score: 74,
    },
  ],
  far_relevant: [
    {
      event_name: 'NYC CyberHack',
      start_date: 'Apr 19, 2026',
      end_date: 'Apr 21, 2026',
      location: 'New York, NY',
      is_online: false,
      domains: ['Cybersecurity', 'AI/ML'],
      registration_url: 'https://mlh.io',
      description: 'Test your cybersecurity skills in capture-the-flag challenges and build defensive AI tools. Over 500 participants expected at Columbia University.',
      relevance_score: 82,
    },
    {
      event_name: 'FinTech Forge Chicago',
      start_date: 'May 10, 2026',
      end_date: 'May 12, 2026',
      location: 'Chicago, IL',
      is_online: false,
      domains: ['Fintech', 'Blockchain/Web3'],
      registration_url: 'https://mlh.io',
      description: 'Shape the future of financial technology at this Midwest hackathon. Partnered with leading banks and fintech startups for real-world challenges.',
      relevance_score: 70,
    },
  ],
  others: [
    {
      event_name: 'Hardware Hacks Austin',
      start_date: 'May 24, 2026',
      end_date: 'May 26, 2026',
      location: 'Austin, TX',
      is_online: false,
      domains: ['Hardware/IoT', 'Gaming'],
      registration_url: 'https://mlh.io',
      description: 'Get hands-on with Arduino, Raspberry Pi, and custom PCBs. Build hardware prototypes and IoT solutions in this maker-focused hackathon.',
      relevance_score: 55,
    },
  ],
  user_location: 'San Francisco, CA',
  selected_domains: ['AI/ML', 'Web Dev', 'Healthcare'],
  total_results: 8,
}

// ─── Utility Functions ─────────────────────────────────────────────

function extractHackathonData(result: any): HackathonSearchResult | null {
  if (!result?.success || !result?.response) return null

  let data = result.response.result

  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return null }
  }

  const tryExtract = (obj: any): HackathonSearchResult | null => {
    if (!obj || typeof obj !== 'object') return null
    if (obj?.nearby_relevant || obj?.online_relevant || obj?.far_relevant || obj?.others) {
      return {
        nearby_relevant: Array.isArray(obj.nearby_relevant) ? obj.nearby_relevant : [],
        online_relevant: Array.isArray(obj.online_relevant) ? obj.online_relevant : [],
        far_relevant: Array.isArray(obj.far_relevant) ? obj.far_relevant : [],
        others: Array.isArray(obj.others) ? obj.others : [],
        user_location: obj.user_location || '',
        selected_domains: Array.isArray(obj.selected_domains) ? obj.selected_domains : [],
        total_results: obj.total_results || 0,
      }
    }
    return null
  }

  const direct = tryExtract(data)
  if (direct) return direct

  if (data?.result) {
    const nested = typeof data.result === 'string' ? (() => { try { return JSON.parse(data.result) } catch { return null } })() : data.result
    const fromNested = tryExtract(nested)
    if (fromNested) return fromNested
  }

  if (data?.response) {
    const nested = typeof data.response === 'string' ? (() => { try { return JSON.parse(data.response) } catch { return null } })() : data.response
    const fromNested = tryExtract(nested)
    if (fromNested) return fromNested
  }

  if (result.response.message && typeof result.response.message === 'string') {
    try {
      const parsed = JSON.parse(result.response.message)
      const fromMessage = tryExtract(parsed)
      if (fromMessage) return fromMessage
    } catch { /* ignore */ }
  }

  return null
}

function formatDateRange(start: string, end: string): string {
  if (!start) return 'TBD'
  if (!end) return start
  return `${start} - ${end}`
}

function truncateText(text: string, maxLength: number): string {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trimEnd() + '...'
}

function getScoreColor(score: number): string {
  if (score >= 90) return '#16a34a'
  if (score >= 75) return '#f59e0b'
  if (score >= 60) return '#f97316'
  return '#94a3b8'
}

// ─── ErrorBoundary ─────────────────────────────────────────────────
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Sub-Components ────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div
      className="rounded-2xl p-6 animate-pulse"
      style={{
        background: 'rgba(255,255,255,0.75)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.18)',
      }}
    >
      <div className="h-5 rounded-lg w-3/4 mb-4" style={{ background: 'hsl(30 30% 90%)' }} />
      <div className="h-4 rounded-lg w-1/2 mb-3" style={{ background: 'hsl(30 30% 90%)' }} />
      <div className="h-4 rounded-lg w-2/3 mb-3" style={{ background: 'hsl(30 30% 90%)' }} />
      <div className="flex gap-2 mb-4">
        <div className="h-6 rounded-full w-16" style={{ background: 'hsl(30 30% 90%)' }} />
        <div className="h-6 rounded-full w-20" style={{ background: 'hsl(30 30% 90%)' }} />
        <div className="h-6 rounded-full w-14" style={{ background: 'hsl(30 30% 90%)' }} />
      </div>
      <div className="h-4 rounded-lg w-full mb-2" style={{ background: 'hsl(30 30% 90%)' }} />
      <div className="h-4 rounded-lg w-5/6" style={{ background: 'hsl(30 30% 90%)' }} />
    </div>
  )
}

function HackathonCard({ hackathon }: { hackathon: Hackathon }) {
  const [expanded, setExpanded] = useState(false)
  const domains = Array.isArray(hackathon?.domains) ? hackathon.domains : []
  const visibleDomains = domains.slice(0, 3)
  const extraCount = domains.length - 3

  return (
    <div
      className="rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
      style={{
        background: 'rgba(255,255,255,0.75)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.18)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
      }}
    >
      <div className="p-6">
        {/* Header: name + score */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3
            className="font-serif font-semibold text-lg leading-snug"
            style={{ color: 'hsl(20 40% 10%)', letterSpacing: '-0.01em' }}
          >
            {hackathon?.event_name ?? 'Untitled Event'}
          </h3>
          {(hackathon?.relevance_score ?? 0) > 0 && (
            <span
              className="shrink-0 text-xs font-semibold px-2 py-1 rounded-full text-white"
              style={{ background: getScoreColor(hackathon.relevance_score) }}
            >
              {hackathon.relevance_score}%
            </span>
          )}
        </div>

        {/* Date */}
        <div className="flex items-center gap-2 mb-2" style={{ color: 'hsl(20 25% 45%)' }}>
          <FiCalendar className="w-4 h-4 shrink-0" />
          <span className="text-sm">{formatDateRange(hackathon?.start_date ?? '', hackathon?.end_date ?? '')}</span>
        </div>

        {/* Location */}
        <div className="flex items-center gap-2 mb-4" style={{ color: 'hsl(20 25% 45%)' }}>
          {hackathon?.is_online ? (
            <>
              <FiGlobe className="w-4 h-4 shrink-0" />
              <span
                className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                style={{ background: 'hsl(142 76% 90%)', color: 'hsl(142 72% 29%)' }}
              >
                Online
              </span>
            </>
          ) : (
            <>
              <FiMapPin className="w-4 h-4 shrink-0" />
              <span className="text-sm">{hackathon?.location ?? 'Location TBD'}</span>
            </>
          )}
        </div>

        {/* Domain pills */}
        {domains.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {visibleDomains.map((domain, idx) => (
              <span
                key={idx}
                className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{
                  background: `${DOMAIN_COLORS[domain] ?? '#94a3b8'}18`,
                  color: DOMAIN_COLORS[domain] ?? '#94a3b8',
                  border: `1px solid ${DOMAIN_COLORS[domain] ?? '#94a3b8'}30`,
                }}
              >
                {domain}
              </span>
            ))}
            {extraCount > 0 && (
              <span
                className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ background: 'hsl(30 30% 90%)', color: 'hsl(20 25% 45%)' }}
              >
                +{extraCount} more
              </span>
            )}
          </div>
        )}

        {/* Description */}
        {hackathon?.description && (
          <p
            className="text-sm leading-relaxed mb-4"
            style={{ color: 'hsl(20 25% 45%)', lineHeight: '1.55' }}
          >
            {expanded ? hackathon.description : truncateText(hackathon.description, 140)}
            {(hackathon.description?.length ?? 0) > 140 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="ml-1 font-medium underline underline-offset-2"
                style={{ color: 'hsl(24 95% 53%)' }}
              >
                {expanded ? 'Show less' : 'Read more'}
              </button>
            )}
          </p>
        )}

        {/* Register button */}
        {hackathon?.registration_url && (
          <a
            href={hackathon.registration_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl transition-all duration-200 hover:shadow-md"
            style={{
              background: 'hsl(24 95% 53%)',
              color: 'hsl(30 40% 98%)',
            }}
          >
            Register
            <FiExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  )
}

function HackathonSection({
  title,
  icon,
  hackathons,
  defaultExpanded,
  accentColor,
}: {
  title: string
  icon: React.ReactNode
  hackathons: Hackathon[]
  defaultExpanded: boolean
  accentColor: string
}) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  const count = hackathons.length

  if (count === 0) return null

  return (
    <div className="mb-8">
      {/* Section Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between py-3 px-4 rounded-xl transition-all duration-200 hover:shadow-sm group"
        style={{
          background: `${accentColor}0C`,
          border: `1px solid ${accentColor}20`,
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: `${accentColor}18`, color: accentColor }}
          >
            {icon}
          </div>
          <h2
            className="font-semibold text-base"
            style={{ color: 'hsl(20 40% 10%)', letterSpacing: '-0.01em' }}
          >
            {title}
          </h2>
          <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ background: `${accentColor}18`, color: accentColor }}
          >
            {count}
          </span>
        </div>
        <div style={{ color: 'hsl(20 25% 45%)' }}>
          {isExpanded ? <FiChevronUp className="w-5 h-5" /> : <FiChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {/* Card grid */}
      {isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-4">
          {hackathons.map((h, idx) => (
            <HackathonCard key={`${h?.event_name ?? ''}-${idx}`} hackathon={h} />
          ))}
        </div>
      )}
    </div>
  )
}

function AgentStatusPanel({ isActive }: { isActive: boolean }) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: 'rgba(255,255,255,0.6)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.18)',
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <FiActivity className="w-4 h-4" style={{ color: 'hsl(24 95% 53%)' }} />
        <h3 className="text-sm font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>
          Powered by AI Agents
        </h3>
      </div>
      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: isActive ? 'hsl(24 95% 53%)' : 'hsl(142 72% 45%)' }}
          />
          <div>
            <p className="text-xs font-medium" style={{ color: 'hsl(20 40% 10%)' }}>
              Search Coordinator
            </p>
            <p className="text-xs" style={{ color: 'hsl(20 25% 45%)' }}>
              {isActive ? 'Processing...' : 'Ready'} -- Orchestrates search workflow
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <div
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: isActive ? 'hsl(24 95% 53%)' : 'hsl(142 72% 45%)' }}
          />
          <div>
            <p className="text-xs font-medium" style={{ color: 'hsl(20 40% 10%)' }}>
              MLH Scraper Agent
            </p>
            <p className="text-xs" style={{ color: 'hsl(20 25% 45%)' }}>
              {isActive ? 'Fetching listings...' : 'Ready'} -- Scrapes MLH hackathon data
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <div
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: isActive ? 'hsl(24 95% 53%)' : 'hsl(142 72% 45%)' }}
          />
          <div>
            <p className="text-xs font-medium" style={{ color: 'hsl(20 40% 10%)' }}>
              Prioritization Agent
            </p>
            <p className="text-xs" style={{ color: 'hsl(20 25% 45%)' }}>
              {isActive ? 'Ranking results...' : 'Ready'} -- Classifies and ranks hackathons
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────

export default function Page() {
  // Search state
  const [location, setLocation] = useState('')
  const [selectedDomains, setSelectedDomains] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [geoLoading, setGeoLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [geoError, setGeoError] = useState<string | null>(null)
  const [searchData, setSearchData] = useState<HackathonSearchResult | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const resultsRef = useRef<HTMLDivElement>(null)

  const displayData = showSampleData ? SAMPLE_DATA : searchData

  const toggleDomain = useCallback((domain: string) => {
    setSelectedDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]
    )
  }, [])

  const clearFilters = useCallback(() => {
    setLocation('')
    setSelectedDomains([])
    setSearchData(null)
    setHasSearched(false)
    setError(null)
    setGeoError(null)
  }, [])

  const handleGeolocate = useCallback(async () => {
    if (!navigator?.geolocation) {
      setGeoError('Geolocation is not supported by your browser.')
      return
    }
    setGeoLoading(true)
    setGeoError(null)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            { headers: { 'Accept': 'application/json' } }
          )
          const data = await res.json()
          const city = data?.address?.city || data?.address?.town || data?.address?.village || data?.address?.county || ''
          const state = data?.address?.state || ''
          const country = data?.address?.country || ''
          const parts = [city, state, country].filter(Boolean)
          setLocation(parts.join(', '))
        } catch {
          setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
        }
        setGeoLoading(false)
      },
      (err) => {
        setGeoError(
          err.code === 1
            ? 'Location access denied. Please enter your location manually.'
            : 'Unable to retrieve your location. Please enter it manually.'
        )
        setGeoLoading(false)
      },
      { timeout: 10000, enableHighAccuracy: false }
    )
  }, [])

  const handleSearch = useCallback(async () => {
    if (!location.trim()) return

    setLoading(true)
    setError(null)
    setHasSearched(true)
    setActiveAgentId(AGENT_ID)

    try {
      const domainStr =
        selectedDomains.length > 0 ? selectedDomains.join(', ') : 'General (all domains)'

      const message = `Find hackathons for a user located in ${location.trim()}. Their selected domain filters are: ${domainStr}. Please search MLH for current hackathon listings and prioritize them based on proximity to the user's location and relevance to their selected domains.`

      const result = await callAIAgent(message, AGENT_ID)

      const extracted = extractHackathonData(result)

      if (extracted) {
        setSearchData(extracted)
      } else if (result?.success) {
        setSearchData({
          nearby_relevant: [],
          online_relevant: [],
          far_relevant: [],
          others: [],
          user_location: location.trim(),
          selected_domains: selectedDomains,
          total_results: 0,
        })
      } else {
        setError(result?.error || result?.response?.message || 'Failed to fetch hackathon data. Please try again.')
      }
    } catch (e) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [location, selectedDomains])

  // Scroll to results on data change
  useEffect(() => {
    if ((searchData || showSampleData) && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [searchData, showSampleData])

  const totalDisplayed = displayData
    ? (displayData.nearby_relevant?.length ?? 0) +
      (displayData.online_relevant?.length ?? 0) +
      (displayData.far_relevant?.length ?? 0) +
      (displayData.others?.length ?? 0)
    : 0

  return (
    <ErrorBoundary>
      <div
        style={{
          ...THEME_VARS,
          background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)',
          minHeight: '100vh',
        }}
      >
        {/* ─── Header ─────────────────────────────────────── */}
        <header
          className="sticky top-0 z-50"
          style={{
            background: 'rgba(255,255,255,0.72)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderBottom: '1px solid rgba(255,255,255,0.18)',
            boxShadow: '0 1px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))',
                }}
              >
                <FiZap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1
                  className="font-sans font-semibold text-xl"
                  style={{ color: 'hsl(20 40% 10%)', letterSpacing: '-0.01em' }}
                >
                  HackathonFinder
                </h1>
                <p className="text-xs hidden sm:block" style={{ color: 'hsl(20 25% 45%)' }}>
                  Discover hackathons near you, filtered by your interests
                </p>
              </div>
            </div>

            {/* Sample Data Toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <span className="text-xs font-medium" style={{ color: 'hsl(20 25% 45%)' }}>
                Sample Data
              </span>
              <div className="relative">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={showSampleData}
                  onChange={() => setShowSampleData(!showSampleData)}
                />
                <div
                  className="w-10 h-5 rounded-full transition-colors duration-200"
                  style={{
                    background: showSampleData ? 'hsl(24 95% 53%)' : 'hsl(30 30% 85%)',
                  }}
                />
                <div
                  className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200"
                  style={{
                    transform: showSampleData ? 'translateX(22px)' : 'translateX(2px)',
                  }}
                />
              </div>
            </label>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
          {/* ─── Search Section ─────────────────────────────── */}
          <section className="mb-12">
            <div className="text-center mb-8">
              <h2
                className="font-serif text-3xl sm:text-4xl font-semibold mb-3"
                style={{ color: 'hsl(20 40% 10%)', letterSpacing: '-0.01em', lineHeight: '1.2' }}
              >
                Find Your Next Hackathon
              </h2>
              <p
                className="text-base max-w-xl mx-auto"
                style={{ color: 'hsl(20 25% 45%)', lineHeight: '1.55' }}
              >
                Enter your location and select your domains of interest. Our AI agents will search MLH listings and prioritize the best hackathons for you.
              </p>
            </div>

            {/* Search card */}
            <div
              className="rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto"
              style={{
                background: 'rgba(255,255,255,0.75)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.18)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
              }}
            >
              {/* Location input row */}
              <div className="flex gap-2 mb-5">
                <div
                  className="flex-1 flex items-center gap-2 rounded-xl px-4 py-3"
                  style={{
                    background: 'hsl(30 40% 98%)',
                    border: '1px solid hsl(30 35% 88%)',
                  }}
                >
                  <FiSearch className="w-4 h-4 shrink-0" style={{ color: 'hsl(20 25% 45%)' }} />
                  <input
                    type="text"
                    placeholder="Enter your city or zip code..."
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && location.trim()) handleSearch()
                    }}
                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-[hsl(20_25%_60%)]"
                    style={{ color: 'hsl(20 40% 10%)' }}
                  />
                </div>
                <button
                  onClick={handleGeolocate}
                  disabled={geoLoading}
                  className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:shadow-md disabled:opacity-50"
                  style={{
                    background: 'hsl(30 35% 92%)',
                    color: 'hsl(20 40% 15%)',
                    border: '1px solid hsl(30 35% 88%)',
                  }}
                  title="Use my location"
                >
                  {geoLoading ? (
                    <FiLoader className="w-4 h-4 animate-spin" />
                  ) : (
                    <FiCrosshair className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Geo error */}
              {geoError && (
                <div
                  className="flex items-start gap-2 text-xs mb-4 p-3 rounded-xl"
                  style={{
                    background: 'hsl(0 84% 97%)',
                    color: 'hsl(0 84% 40%)',
                    border: '1px solid hsl(0 84% 90%)',
                  }}
                >
                  <FiAlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{geoError}</span>
                </div>
              )}

              {/* Domain Filter Label */}
              <div className="flex items-center gap-2 mb-3">
                <FiFilter className="w-3.5 h-3.5" style={{ color: 'hsl(20 25% 45%)' }} />
                <span className="text-xs font-medium" style={{ color: 'hsl(20 25% 45%)' }}>
                  Filter by domain
                </span>
              </div>

              {/* Domain pills */}
              <div className="flex flex-wrap gap-2 mb-6">
                {DOMAIN_OPTIONS.map((domain) => {
                  const isSelected = selectedDomains.includes(domain)
                  return (
                    <button
                      key={domain}
                      onClick={() => toggleDomain(domain)}
                      className="text-xs font-medium px-3 py-1.5 rounded-full transition-all duration-200"
                      style={
                        isSelected
                          ? {
                              background: 'hsl(24 95% 53%)',
                              color: 'hsl(30 40% 98%)',
                              border: '1px solid hsl(24 95% 53%)',
                              boxShadow: '0 2px 8px hsla(24, 95%, 53%, 0.25)',
                            }
                          : {
                              background: 'transparent',
                              color: 'hsl(20 25% 45%)',
                              border: '1px solid hsl(30 35% 88%)',
                            }
                      }
                    >
                      {domain}
                    </button>
                  )
                })}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleSearch}
                  disabled={loading || !location.trim()}
                  className="flex-1 flex items-center justify-center gap-2 font-medium text-sm py-3 rounded-xl transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    background: location.trim()
                      ? 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))'
                      : 'hsl(30 30% 85%)',
                    color: 'hsl(30 40% 98%)',
                    boxShadow: location.trim() ? '0 4px 16px hsla(24, 95%, 53%, 0.3)' : 'none',
                  }}
                >
                  {loading ? (
                    <>
                      <FiLoader className="w-4 h-4 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <FiSearch className="w-4 h-4" />
                      Find Hackathons
                    </>
                  )}
                </button>

                {(location || selectedDomains.length > 0) && (
                  <button
                    onClick={clearFilters}
                    className="text-xs font-medium px-3 py-2 rounded-xl transition-all duration-200"
                    style={{ color: 'hsl(20 25% 45%)' }}
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* ─── Loading State ──────────────────────────────── */}
          {loading && (
            <section className="mb-12">
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full" style={{ background: 'hsl(24 95% 53%)', color: 'white' }}>
                  <FiLoader className="w-4 h-4 animate-spin" />
                  AI agents are searching and prioritizing hackathons...
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            </section>
          )}

          {/* ─── Error State ───────────────────────────────── */}
          {error && !loading && (
            <section className="mb-12">
              <div
                className="max-w-lg mx-auto rounded-2xl p-6 text-center"
                style={{
                  background: 'rgba(255,255,255,0.75)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: '1px solid hsl(0 84% 90%)',
                }}
              >
                <FiAlertCircle className="w-10 h-10 mx-auto mb-3" style={{ color: 'hsl(0 84% 60%)' }} />
                <h3 className="font-semibold text-base mb-2" style={{ color: 'hsl(20 40% 10%)' }}>
                  Search Failed
                </h3>
                <p className="text-sm mb-4" style={{ color: 'hsl(20 25% 45%)' }}>
                  {error}
                </p>
                <button
                  onClick={handleSearch}
                  className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl"
                  style={{
                    background: 'hsl(24 95% 53%)',
                    color: 'hsl(30 40% 98%)',
                  }}
                >
                  <FiSearch className="w-3.5 h-3.5" />
                  Try Again
                </button>
              </div>
            </section>
          )}

          {/* ─── Results ───────────────────────────────────── */}
          {!loading && displayData && (
            <section ref={resultsRef}>
              {/* Results header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <h2
                    className="font-serif text-2xl font-semibold"
                    style={{ color: 'hsl(20 40% 10%)', letterSpacing: '-0.01em' }}
                  >
                    {showSampleData ? 'Sample Results' : 'Search Results'}
                  </h2>
                  <p className="text-sm mt-1" style={{ color: 'hsl(20 25% 45%)' }}>
                    {totalDisplayed} hackathon{totalDisplayed !== 1 ? 's' : ''} found
                    {displayData.user_location ? ` near ${displayData.user_location}` : ''}
                    {Array.isArray(displayData.selected_domains) && displayData.selected_domains.length > 0
                      ? ` in ${displayData.selected_domains.join(', ')}`
                      : ''}
                  </p>
                </div>
              </div>

              {/* Empty state */}
              {totalDisplayed === 0 && (
                <div
                  className="rounded-2xl p-10 text-center"
                  style={{
                    background: 'rgba(255,255,255,0.75)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255,255,255,0.18)',
                  }}
                >
                  <FiSearch className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(30 30% 80%)' }} />
                  <h3 className="font-semibold text-lg mb-2" style={{ color: 'hsl(20 40% 10%)' }}>
                    No hackathons match your criteria
                  </h3>
                  <p className="text-sm max-w-md mx-auto" style={{ color: 'hsl(20 25% 45%)' }}>
                    Try broadening your domain filters or changing your location to discover more events.
                  </p>
                </div>
              )}

              {/* Priority sections */}
              <HackathonSection
                title="Nearby & Relevant"
                icon={<FiMapPin className="w-4 h-4" />}
                hackathons={Array.isArray(displayData?.nearby_relevant) ? displayData.nearby_relevant : []}
                defaultExpanded={true}
                accentColor="hsl(24, 95%, 53%)"
              />
              <HackathonSection
                title="Online & Relevant"
                icon={<FiGlobe className="w-4 h-4" />}
                hackathons={Array.isArray(displayData?.online_relevant) ? displayData.online_relevant : []}
                defaultExpanded={true}
                accentColor="hsl(142, 72%, 45%)"
              />
              <HackathonSection
                title="Far & Relevant"
                icon={<FiNavigation className="w-4 h-4" />}
                hackathons={Array.isArray(displayData?.far_relevant) ? displayData.far_relevant : []}
                defaultExpanded={true}
                accentColor="hsl(240, 60%, 60%)"
              />
              <HackathonSection
                title="Other Hackathons"
                icon={<FiList className="w-4 h-4" />}
                hackathons={Array.isArray(displayData?.others) ? displayData.others : []}
                defaultExpanded={false}
                accentColor="hsl(20, 25%, 55%)"
              />
            </section>
          )}

          {/* ─── Default empty state (before search) ────── */}
          {!loading && !displayData && !error && !hasSearched && (
            <section className="text-center py-16">
              <div
                className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, hsl(24 95% 93%), hsl(12 80% 92%))',
                }}
              >
                <FiSearch className="w-8 h-8" style={{ color: 'hsl(24 95% 53%)' }} />
              </div>
              <h3
                className="font-serif text-xl font-semibold mb-2"
                style={{ color: 'hsl(20 40% 10%)' }}
              >
                Ready to discover hackathons
              </h3>
              <p
                className="text-sm max-w-md mx-auto"
                style={{ color: 'hsl(20 25% 45%)', lineHeight: '1.55' }}
              >
                Enter your location and select your domains above, then hit "Find Hackathons" to search. You can also toggle on Sample Data in the header to preview the experience.
              </p>
            </section>
          )}

          {/* ─── Agent Status Panel ─────────────────────── */}
          <section className="mt-12 max-w-sm mx-auto">
            <AgentStatusPanel isActive={activeAgentId !== null} />
          </section>
        </main>
      </div>
    </ErrorBoundary>
  )
}
