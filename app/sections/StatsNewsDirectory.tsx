'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { callAIAgent } from '@/lib/aiAgent'
import { Loader2, ArrowLeft, RefreshCw, ExternalLink, Phone, Mail, Globe, Search, TrendingUp, CheckCircle, Clock, AlertTriangle, BarChart3, Users, MapPin } from 'lucide-react'

// ----- STATS -----

interface StatsProps {
  onNavigate: (screen: string) => void
  complaints: any[]
  showSample: boolean
}

const SAMPLE_STATS = {
  totalFiled: 12847,
  resolutionRate: 78.3,
  avgResponseDays: 4.2,
  activeComplaints: 2156,
  categories: [
    { name: 'Infrastructure', count: 3842, rate: 82 },
    { name: 'Environmental', count: 2165, rate: 71 },
    { name: 'Digital Fraud', count: 1893, rate: 85 },
    { name: 'Public Health', count: 1654, rate: 76 },
    { name: 'Utilities', count: 1432, rate: 69 },
    { name: 'Transport', count: 987, rate: 74 },
    { name: 'Law & Order', count: 534, rate: 63 },
    { name: 'Bribery', count: 340, rate: 58 },
  ],
  topAuthorities: [
    { name: 'BMC Mumbai', rate: 91, avg: 2.1 },
    { name: 'GHMC Hyderabad', rate: 87, avg: 3.0 },
    { name: 'BBMP Bangalore', rate: 84, avg: 3.5 },
  ],
  worstAuthorities: [
    { name: 'Municipal Corp, Patna', rate: 42, avg: 12.3 },
    { name: 'PWD Lucknow', rate: 48, avg: 10.1 },
    { name: 'District Admin, Bareilly', rate: 51, avg: 9.4 },
  ],
}

export function StatsSection({ onNavigate, complaints, showSample }: StatsProps) {
  const stats = showSample ? SAMPLE_STATS : null
  const catColors = ['bg-blue-500', 'bg-green-500', 'bg-red-500', 'bg-teal-500', 'bg-yellow-500', 'bg-purple-500', 'bg-slate-500', 'bg-orange-500']

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => onNavigate('home')}><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-2xl font-semibold">Government Stats & Metrics</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="pt-5 text-center">
            <TrendingUp className="h-6 w-6 mx-auto text-blue-600 mb-1" />
            <p className="text-2xl font-bold">{stats ? stats.totalFiled.toLocaleString() : '--'}</p>
            <p className="text-xs text-muted-foreground">Total Filed</p>
          </CardContent>
        </Card>
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="pt-5 text-center">
            <CheckCircle className="h-6 w-6 mx-auto text-green-600 mb-1" />
            <p className="text-2xl font-bold">{stats ? `${stats.resolutionRate}%` : '--'}</p>
            <p className="text-xs text-muted-foreground">Resolution Rate</p>
          </CardContent>
        </Card>
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="pt-5 text-center">
            <Clock className="h-6 w-6 mx-auto text-amber-600 mb-1" />
            <p className="text-2xl font-bold">{stats ? `${stats.avgResponseDays}d` : '--'}</p>
            <p className="text-xs text-muted-foreground">Avg Response</p>
          </CardContent>
        </Card>
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="pt-5 text-center">
            <AlertTriangle className="h-6 w-6 mx-auto text-red-600 mb-1" />
            <p className="text-2xl font-bold">{stats ? stats.activeComplaints.toLocaleString() : '--'}</p>
            <p className="text-xs text-muted-foreground">Active</p>
          </CardContent>
        </Card>
      </div>

      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-white/75 backdrop-blur-md border-white/20">
            <CardHeader><CardTitle className="text-base">Complaints by Category</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {stats.categories.map((cat, i) => (
                <div key={cat.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{cat.name}</span>
                    <span className="text-muted-foreground">{cat.count.toLocaleString()}</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${catColors[i] ?? 'bg-gray-500'}`} style={{ width: `${(cat.count / stats.totalFiled) * 100 * 3}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-white/75 backdrop-blur-md border-white/20">
            <CardHeader><CardTitle className="text-base">Resolution Rate by Category</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {stats.categories.map((cat) => (
                <div key={cat.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{cat.name}</span>
                    <span className="text-muted-foreground">{cat.rate}%</span>
                  </div>
                  <Progress value={cat.rate} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-white/75 backdrop-blur-md border-white/20">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600" /> Top Performing Authorities</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {stats.topAuthorities.map((auth, i) => (
                <div key={auth.name} className="flex items-center justify-between p-2 bg-green-50/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-green-700">#{i + 1}</span>
                    <span className="text-sm">{auth.name}</span>
                  </div>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span>{auth.rate}% resolved</span>
                    <span>{auth.avg}d avg</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-white/75 backdrop-blur-md border-white/20">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-red-600" /> Needs Improvement</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {stats.worstAuthorities.map((auth, i) => (
                <div key={auth.name} className="flex items-center justify-between p-2 bg-red-50/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-red-700">#{i + 1}</span>
                    <span className="text-sm">{auth.name}</span>
                  </div>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span>{auth.rate}% resolved</span>
                    <span>{auth.avg}d avg</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {!stats && (
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="py-16 text-center">
            <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground">Enable Sample Data to view statistics</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ----- NEWS -----

const NEWS_AGENT_ID = '69e32f9c7b7a3e70a55b4646'

interface NewsProps {
  onNavigate: (screen: string) => void
  articles: any[]
  setArticles: (a: any[]) => void
  showSample: boolean
}

const SAMPLE_ARTICLES = [
  { headline: 'Delhi Air Quality Drops to Severe: Emergency Measures Announced', summary: 'The Delhi government has announced a series of emergency measures including work-from-home mandates and school closures as AQI crosses 450.', source: 'The Hindu', date: '2026-04-16', category: 'Environmental', url: '#', is_breaking: true },
  { headline: 'Smart City Mission: 14 Cities Miss Phase-3 Deadline', summary: '14 cities under the Smart City Mission have failed to complete Phase-3 infrastructure projects, raising concerns about fund utilization.', source: 'Economic Times', date: '2026-04-15', category: 'Infrastructure', url: '#', is_breaking: false },
  { headline: 'Cyber Fraud Ring Busted in Hyderabad: 200 Crore Scam', summary: 'Hyderabad police have arrested 23 people in connection with a massive online fraud ring targeting senior citizens across South India.', source: 'NDTV', date: '2026-04-15', category: 'Fraud', url: '#', is_breaking: false },
  { headline: 'Kerala Floods: NDRF Deployed in 3 Districts', summary: 'Heavy rainfall continues to batter Kerala with NDRF teams deployed in Wayanad, Idukki, and Ernakulam districts.', source: 'India Today', date: '2026-04-14', category: 'Environmental', url: '#', is_breaking: true },
  { headline: 'Public Health Alert: Dengue Cases Surge 40% in Maharashtra', summary: 'Maharashtra health department reports a 40% increase in dengue cases, with Pune and Nagpur being the worst affected cities.', source: 'Hindustan Times', date: '2026-04-14', category: 'Health', url: '#', is_breaking: false },
  { headline: 'Mumbai Local Trains: New AC Rakes to Start from May', summary: 'Western Railway announces deployment of 12 new AC local train rakes on the Mumbai suburban network starting May 2026.', source: 'TOI', date: '2026-04-13', category: 'Transport', url: '#', is_breaking: false },
]

const NEWS_CATEGORIES = ['All', 'Infrastructure', 'Environmental', 'Fraud', 'Governance', 'Health', 'Transport']

export function NewsSection({ onNavigate, articles, setArticles, showSample }: NewsProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('All')

  const displayArticles = showSample && articles.length === 0 ? SAMPLE_ARTICLES : articles

  const handleRefresh = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await callAIAgent('Get the latest civil news from India covering infrastructure, environment, fraud, governance, health, and transport', NEWS_AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        const fetched = Array.isArray(data?.articles) ? data.articles : []
        setArticles(fetched)
      } else {
        setError(result?.error ?? 'Failed to fetch news')
      }
    } catch (err: any) {
      setError(err?.message ?? 'Failed to fetch news')
    } finally {
      setLoading(false)
    }
  }

  const filtered = activeTab === 'All'
    ? displayArticles
    : displayArticles.filter((a: any) => (a?.category ?? '').toLowerCase().includes(activeTab.toLowerCase()))

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => onNavigate('home')}><ArrowLeft className="h-5 w-5" /></Button>
          <h1 className="text-2xl font-semibold">Civil News</h1>
        </div>
        <Button onClick={handleRefresh} disabled={loading} variant="outline" className="gap-1">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
        </Button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />{error}
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList className="flex-wrap h-auto gap-1">
          {NEWS_CATEGORIES.map(cat => (
            <TabsTrigger key={cat} value={cat} className="text-xs">{cat}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {Array.isArray(filtered) && filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((article: any, i: number) => (
            <Card key={i} className="bg-white/75 backdrop-blur-md border-white/20 hover:shadow-lg transition-shadow">
              <CardContent className="pt-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  {article?.category && <Badge variant="outline" className="text-xs flex-shrink-0">{article.category}</Badge>}
                  {article?.is_breaking && <Badge className="bg-red-100 text-red-700 text-xs flex-shrink-0">Breaking</Badge>}
                </div>
                <h3 className="font-medium text-sm line-clamp-2 mb-2">{article?.headline ?? 'Untitled'}</h3>
                <p className="text-xs text-muted-foreground line-clamp-3 mb-3">{article?.summary ?? ''}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{article?.source ?? ''}</span>
                    <span>{article?.date ?? ''}</span>
                  </div>
                  {article?.url && article.url !== '#' && (
                    <a href={article.url} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="icon" className="h-7 w-7"><ExternalLink className="h-3.5 w-3.5" /></Button>
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="py-16 text-center">
            <Globe className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground mb-2">No articles loaded</p>
            <Button onClick={handleRefresh} disabled={loading} size="sm" className="gap-1">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Load News
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ----- AUTHORITY DIRECTORY -----

const AUTHORITY_AGENT_ID = '69e32f9d7b7a3e70a55b4648'

interface DirectoryProps {
  onNavigate: (screen: string) => void
  showSample: boolean
}

interface AuthorityResult {
  department?: string
  officer_name?: string
  designation?: string
  state?: string
  district?: string
  jurisdiction?: string
  phone?: string
  email?: string
  website?: string
  twitter_handle?: string
  facebook_url?: string
  whatsapp?: string
  avg_response_days?: number
  resolution_rate?: number
}

const SAMPLE_AUTHORITIES: AuthorityResult[] = [
  { department: 'Municipal Corporation of Greater Mumbai', officer_name: 'Dr. Iqbal Singh Chahal', designation: 'Commissioner', state: 'Maharashtra', district: 'Mumbai', jurisdiction: 'Greater Mumbai', phone: '+91-22-22620251', email: 'commissioner@mcgm.gov.in', website: 'https://portal.mcgm.gov.in', twitter_handle: '@mybaboralcgm', facebook_url: '', whatsapp: '+91-22-22620251', avg_response_days: 2.1, resolution_rate: 91 },
  { department: 'Delhi Jal Board', officer_name: 'Shilpa Shinde', designation: 'CEO', state: 'Delhi', district: 'New Delhi', jurisdiction: 'NCT Delhi', phone: '+91-11-23527679', email: 'ceo@djb.gov.in', website: 'https://djb.gov.in', twitter_handle: '@DelhiJalBoard', facebook_url: 'https://facebook.com/DelhiJalBoard', whatsapp: '', avg_response_days: 3.5, resolution_rate: 74 },
  { department: 'BBMP Bangalore', officer_name: 'Tushar Giri Nath', designation: 'Chief Commissioner', state: 'Karnataka', district: 'Bangalore Urban', jurisdiction: 'Bruhat Bengaluru', phone: '+91-80-22975803', email: 'commissioner@bbmp.gov.in', website: 'https://bbmp.gov.in', twitter_handle: '@ABORALBBMP', facebook_url: '', whatsapp: '+91-80-22975803', avg_response_days: 3.0, resolution_rate: 84 },
]

export function DirectorySection({ onNavigate, showSample }: DirectoryProps) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<AuthorityResult[]>(showSample ? SAMPLE_AUTHORITIES : [])
  const [totalResults, setTotalResults] = useState(showSample ? 3 : 0)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async () => {
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    try {
      const result = await callAIAgent(`Search authorities: ${query.trim()}`, AUTHORITY_AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        const fetched = Array.isArray(data?.results) ? data.results : []
        setResults(fetched as AuthorityResult[])
        setTotalResults(data?.total_results ?? fetched.length)
      } else {
        setError(result?.error ?? 'Search failed')
      }
    } catch (err: any) {
      setError(err?.message ?? 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => onNavigate('home')}><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-2xl font-semibold">Authority Directory</h1>
      </div>

      <Card className="bg-white/75 backdrop-blur-md border-white/20 mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Input
              placeholder="Search by department, state, district, or category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={loading} className="gap-1">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Search
            </Button>
          </div>
          {totalResults > 0 && <p className="text-xs text-muted-foreground mt-2">{totalResults} result(s) found</p>}
        </CardContent>
      </Card>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />{error}
        </div>
      )}

      {results.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((auth, i) => (
            <Card key={i} className="bg-white/75 backdrop-blur-md border-white/20">
              <CardContent className="pt-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-sm">{auth?.department ?? 'Unknown'}</h3>
                    {auth?.officer_name && <p className="text-xs text-muted-foreground">{auth.officer_name}{auth?.designation ? ` - ${auth.designation}` : ''}</p>}
                  </div>
                  {(auth?.resolution_rate ?? 0) > 0 && (
                    <Badge variant={auth.resolution_rate! >= 80 ? 'default' : 'secondary'} className="text-xs">{auth.resolution_rate}%</Badge>
                  )}
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                  {auth?.state && <Badge variant="outline" className="text-xs gap-1"><MapPin className="h-3 w-3" />{auth.state}</Badge>}
                  {auth?.district && <Badge variant="outline" className="text-xs">{auth.district}</Badge>}
                  {auth?.jurisdiction && <Badge variant="outline" className="text-xs">{auth.jurisdiction}</Badge>}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {auth?.phone && <Badge variant="outline" className="text-xs gap-1"><Phone className="h-3 w-3" />{auth.phone}</Badge>}
                  {auth?.email && (
                    <a href={`mailto:${auth.email}`}>
                      <Badge variant="outline" className="text-xs gap-1 cursor-pointer hover:bg-secondary"><Mail className="h-3 w-3" />{auth.email}</Badge>
                    </a>
                  )}
                  {auth?.website && (
                    <a href={auth.website} target="_blank" rel="noopener noreferrer">
                      <Badge variant="outline" className="text-xs gap-1 cursor-pointer hover:bg-secondary"><Globe className="h-3 w-3" />Website</Badge>
                    </a>
                  )}
                  {auth?.twitter_handle && (
                    <a href={`https://twitter.com/${auth.twitter_handle.replace('@', '')}`} target="_blank" rel="noopener noreferrer">
                      <Badge variant="outline" className="text-xs gap-1 cursor-pointer hover:bg-secondary">X {auth.twitter_handle}</Badge>
                    </a>
                  )}
                  {auth?.facebook_url && (
                    <a href={auth.facebook_url} target="_blank" rel="noopener noreferrer">
                      <Badge variant="outline" className="text-xs gap-1 cursor-pointer hover:bg-secondary">Facebook</Badge>
                    </a>
                  )}
                  {auth?.whatsapp && <Badge variant="outline" className="text-xs gap-1">WhatsApp: {auth.whatsapp}</Badge>}
                </div>

                {(auth?.avg_response_days ?? 0) > 0 && (
                  <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                    <span>Avg Response: {auth.avg_response_days} days</span>
                    <span>Resolution: {auth?.resolution_rate ?? 0}%</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="py-16 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground">{showSample ? 'No results' : 'Search for government authorities'}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default StatsSection
