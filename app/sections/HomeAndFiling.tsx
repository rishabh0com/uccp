'use client'

import React, { useState, useCallback, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { Loader2, FileText, Mic, Search, Upload, CheckCircle, AlertTriangle, Shield, TrendingUp, Clock, Users, ChevronRight, Download, Phone, Mail, Globe, ExternalLink, X, ArrowLeft, ArrowRight } from 'lucide-react'

interface NewsArticle {
  headline?: string
  summary?: string
  source?: string
  date?: string
  category?: string
  url?: string
  is_breaking?: boolean
}

interface HomeProps {
  onNavigate: (screen: string) => void
  newsArticles: NewsArticle[]
  complaints: any[]
  showSample: boolean
}

const CATEGORIES = [
  { name: 'Infrastructure', desc: 'Roads, bridges, buildings', color: 'bg-blue-50 border-blue-200 text-blue-700' },
  { name: 'Digital Fraud', desc: 'Online scams, cyber crime', color: 'bg-red-50 border-red-200 text-red-700' },
  { name: 'Bribery & Corruption', desc: 'Government misconduct', color: 'bg-orange-50 border-orange-200 text-orange-700' },
  { name: 'Environmental', desc: 'Pollution, deforestation', color: 'bg-green-50 border-green-200 text-green-700' },
  { name: 'Public Health', desc: 'Hospitals, sanitation', color: 'bg-teal-50 border-teal-200 text-teal-700' },
  { name: 'Transport', desc: 'Public transit, traffic', color: 'bg-purple-50 border-purple-200 text-purple-700' },
  { name: 'Utilities', desc: 'Water, electricity, gas', color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
  { name: 'Law & Order', desc: 'Police, judiciary', color: 'bg-slate-50 border-slate-200 text-slate-700' },
]

const SAMPLE_COMPLAINTS = [
  { complaint_id: 'UCCP-2026-000142', category: 'Infrastructure', status: 'Under Review', severity: 'High', created_at: '2026-04-15' },
  { complaint_id: 'UCCP-2026-000138', category: 'Environmental', status: 'Assigned', severity: 'Medium', created_at: '2026-04-14' },
  { complaint_id: 'UCCP-2026-000135', category: 'Digital Fraud', status: 'Resolved', severity: 'Critical', created_at: '2026-04-12' },
]

export function HomeSection({ onNavigate, newsArticles, complaints, showSample }: HomeProps) {
  const displayComplaints = showSample ? SAMPLE_COMPLAINTS : (Array.isArray(complaints) ? complaints.slice(0, 5) : [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <section className="text-center py-12">
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-foreground mb-4">Unified Civil Complaint Portal</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">AI-powered platform for filing, tracking, and resolving citizen complaints across India. Your voice matters.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button size="lg" className="gap-2 bg-amber-600 hover:bg-amber-700 text-white" onClick={() => onNavigate('file')}>
            <FileText className="h-5 w-5" /> File a Complaint
          </Button>
          <Button size="lg" variant="outline" className="gap-2" onClick={() => onNavigate('voice')}>
            <Mic className="h-5 w-5" /> File by Voice
          </Button>
          <Button size="lg" variant="outline" className="gap-2" onClick={() => onNavigate('track')}>
            <Search className="h-5 w-5" /> Track Complaint
          </Button>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Complaint Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => (
            <button key={cat.name} onClick={() => onNavigate('file')} className={`p-4 rounded-xl border text-left transition-all hover:shadow-md ${cat.color}`}>
              <h3 className="font-medium text-sm">{cat.name}</h3>
              <p className="text-xs opacity-70 mt-1">{cat.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="pt-6 text-center">
            <TrendingUp className="h-8 w-8 mx-auto text-green-600 mb-2" />
            <p className="text-3xl font-bold">{showSample ? '12,847' : '--'}</p>
            <p className="text-sm text-muted-foreground">Total Complaints Filed</p>
          </CardContent>
        </Card>
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="h-8 w-8 mx-auto text-blue-600 mb-2" />
            <p className="text-3xl font-bold">{showSample ? '78.3%' : '--'}</p>
            <p className="text-sm text-muted-foreground">Resolution Rate</p>
          </CardContent>
        </Card>
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="pt-6 text-center">
            <Clock className="h-8 w-8 mx-auto text-amber-600 mb-2" />
            <p className="text-3xl font-bold">{showSample ? '4.2 days' : '--'}</p>
            <p className="text-sm text-muted-foreground">Avg Response Time</p>
          </CardContent>
        </Card>
      </section>

      {(Array.isArray(newsArticles) && newsArticles.length > 0) && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Latest Civil News</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('news')}>View All <ChevronRight className="h-4 w-4 ml-1" /></Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {newsArticles.slice(0, 3).map((article, i) => (
              <Card key={i} className="bg-white/75 backdrop-blur-md border-white/20">
                <CardContent className="pt-5">
                  {article?.is_breaking && <Badge className="mb-2 bg-red-100 text-red-700">Breaking</Badge>}
                  <h3 className="font-medium text-sm line-clamp-2 mb-2">{article?.headline ?? 'Untitled'}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">{article?.summary ?? ''}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-muted-foreground">{article?.source ?? ''}</span>
                    <span className="text-xs text-muted-foreground">{article?.date ?? ''}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {displayComplaints.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
          <Card className="bg-white/75 backdrop-blur-md border-white/20">
            <CardContent className="pt-4">
              {displayComplaints.map((c: any, i: number) => (
                <div key={i} className={`flex items-center justify-between py-3 ${i > 0 ? 'border-t border-border' : ''}`}>
                  <div>
                    <p className="text-sm font-medium">{c?.complaint_id ?? 'N/A'}</p>
                    <p className="text-xs text-muted-foreground">{c?.category ?? ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={c?.severity === 'Critical' ? 'destructive' : 'secondary'} className="text-xs">{c?.severity ?? 'Medium'}</Badge>
                    <Badge variant="outline" className="text-xs">{c?.status ?? 'Filed'}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  )
}

// ----- FILING WIZARD -----

const MANAGER_ID = '69e32f9b2d7e7178525c1496'

interface FilingProps {
  onNavigate: (screen: string) => void
  onComplaintFiled: (data: any) => void
  showSample: boolean
}

interface ComplaintResult {
  complaint_id?: string
  status?: string
  category?: string
  sub_category?: string
  severity?: string
  analysis_summary?: string
  formal_report?: string
  authority?: {
    department?: string
    officer_name?: string
    state?: string
    district?: string
    phone?: string
    email?: string
    portal_url?: string
    twitter_handle?: string
    facebook_url?: string
  }
  citizen_rights?: string
  suggested_action?: string
}

export function FilingWizard({ onNavigate, onComplaintFiled, showSample }: FilingProps) {
  const [step, setStep] = useState(1)
  const [description, setDescription] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ComplaintResult | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [severity, setSeverity] = useState('')
  const [category, setCategory] = useState('')
  const [subCategory, setSubCategory] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const droppedFiles = Array.from(e.dataTransfer.files)
    setFiles(prev => [...prev, ...droppedFiles])
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)])
    }
  }, [])

  const removeFile = (idx: number) => setFiles(prev => prev.filter((_, i) => i !== idx))

  const handleAnalyze = async () => {
    if (!description.trim() && files.length === 0) return
    setLoading(true)
    setError(null)
    setStep(2)

    try {
      let assetIds: string[] = []
      if (files.length > 0) {
        const uploadResult = await uploadFiles(files)
        if (uploadResult.success) {
          assetIds = uploadResult.asset_ids
        }
      }

      const message = `Analyze and process this civil complaint: ${description}`
      const agentResult = await callAIAgent(message, MANAGER_ID, assetIds.length > 0 ? { assets: assetIds } : undefined)

      if (agentResult.success) {
        const data = agentResult?.response?.result ?? {}
        setResult(data as ComplaintResult)
        setSeverity(data?.severity ?? 'Medium')
        setCategory(data?.category ?? '')
        setSubCategory(data?.sub_category ?? '')

        const pdfFiles = agentResult?.module_outputs?.artifact_files
        if (Array.isArray(pdfFiles) && pdfFiles.length > 0) {
          setPdfUrl(pdfFiles[0]?.file_url ?? null)
        }
        setStep(3)
      } else {
        setError(agentResult?.error ?? agentResult?.response?.message ?? 'Processing failed')
        setStep(1)
      }
    } catch (err: any) {
      setError(err?.message ?? 'Processing failed')
      setStep(1)
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async () => {
    setStep(4)
    try {
      const complaintData = {
        complaint_id: result?.complaint_id ?? `UCCP-2026-${String(Math.floor(Math.random() * 999999)).padStart(6, '0')}`,
        category: category || result?.category || '',
        sub_category: subCategory || result?.sub_category || '',
        description,
        severity: severity || result?.severity || 'Medium',
        status: result?.status ?? 'Filed',
        authority_department: result?.authority?.department ?? '',
        authority_officer: result?.authority?.officer_name ?? '',
        authority_email: result?.authority?.email ?? '',
        authority_phone: result?.authority?.phone ?? '',
        ai_report: result?.formal_report ?? '',
        analysis_summary: result?.analysis_summary ?? '',
        pdf_url: pdfUrl ?? '',
        citizen_rights: result?.citizen_rights ?? '',
        suggested_action: result?.suggested_action ?? '',
      }
      await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(complaintData),
      })
      onComplaintFiled(complaintData)
      setStep(5)
    } catch {
      setStep(5)
    }
  }

  const severityOptions = ['Low', 'Medium', 'High', 'Critical']
  const sevColors: Record<string, string> = { Low: 'bg-green-100 text-green-700 border-green-300', Medium: 'bg-yellow-100 text-yellow-700 border-yellow-300', High: 'bg-orange-100 text-orange-700 border-orange-300', Critical: 'bg-red-100 text-red-700 border-red-300' }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => onNavigate('home')}><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-2xl font-semibold">File a Complaint</h1>
      </div>

      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3, 4, 5].map((s) => (
          <React.Fragment key={s}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${step >= s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>{s}</div>
            {s < 5 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-primary' : 'bg-secondary'}`} />}
          </React.Fragment>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" /> {error}
        </div>
      )}

      {step === 1 && (
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardHeader>
            <CardTitle className="text-lg">Describe Your Complaint</CardTitle>
            <CardDescription>Upload evidence and describe the issue in detail</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
              className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm font-medium">Drag & drop files here</p>
              <p className="text-xs text-muted-foreground mt-1">Photos, videos, documents</p>
              <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleFileSelect} accept="image/*,video/*,.pdf,.doc,.docx" />
            </div>
            {files.length > 0 && (
              <div className="space-y-2">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-secondary rounded-lg">
                    <span className="text-sm truncate flex-1">{f.name}</span>
                    <Button variant="ghost" size="icon" onClick={() => removeFile(i)}><X className="h-4 w-4" /></Button>
                  </div>
                ))}
              </div>
            )}
            <div>
              <Label>Complaint Description</Label>
              <Textarea
                placeholder="Describe the issue in detail. Include location, time, and any relevant information..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                className="mt-1"
              />
            </div>
            <div className="flex justify-between items-center">
              <Button variant="ghost" className="gap-1" onClick={() => onNavigate('voice')}>
                <Mic className="h-4 w-4" /> Or use Voice
              </Button>
              <Button onClick={handleAnalyze} disabled={!description.trim() && files.length === 0} className="gap-1">
                Analyze <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="py-16 text-center">
            <Loader2 className="h-12 w-12 mx-auto animate-spin text-primary mb-4" />
            <h3 className="text-lg font-medium mb-2">Analyzing Your Complaint</h3>
            <p className="text-sm text-muted-foreground">AI is reviewing evidence, classifying the issue, and routing to the right authority...</p>
            <Progress value={66} className="mt-6 max-w-xs mx-auto" />
          </CardContent>
        </Card>
      )}

      {step === 3 && result && (
        <div className="space-y-4">
          <Card className="bg-white/75 backdrop-blur-md border-white/20">
            <CardHeader><CardTitle className="text-lg">AI Analysis Result</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Category</Label>
                  <Input value={category} onChange={(e) => setCategory(e.target.value)} />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Sub-Category</Label>
                  <Input value={subCategory} onChange={(e) => setSubCategory(e.target.value)} />
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Severity</Label>
                <div className="flex gap-2 mt-1">
                  {severityOptions.map((s) => (
                    <button key={s} onClick={() => setSeverity(s)} className={`px-3 py-1.5 rounded-full text-xs font-medium border ${severity === s ? sevColors[s] ?? 'bg-secondary' : 'bg-white border-border text-muted-foreground'}`}>{s}</button>
                  ))}
                </div>
              </div>
              {result?.analysis_summary && (
                <div>
                  <Label className="text-xs text-muted-foreground">Analysis Summary</Label>
                  <p className="text-sm mt-1 bg-secondary/50 p-3 rounded-lg">{result.analysis_summary}</p>
                </div>
              )}
            </CardContent>
          </Card>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}><ArrowLeft className="h-4 w-4 mr-1" /> Back</Button>
            <Button onClick={handleConfirm} className="gap-1">Confirm & File <ArrowRight className="h-4 w-4" /></Button>
          </div>
        </div>
      )}

      {step === 4 && (
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="py-16 text-center">
            <Loader2 className="h-12 w-12 mx-auto animate-spin text-primary mb-4" />
            <h3 className="text-lg font-medium">Filing your complaint...</h3>
          </CardContent>
        </Card>
      )}

      {step === 5 && (
        <Card className="bg-white/75 backdrop-blur-md border-white/20">
          <CardContent className="py-10 text-center">
            <CheckCircle className="h-16 w-16 mx-auto text-green-600 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Complaint Filed Successfully</h3>
            <p className="text-2xl font-bold text-primary mb-4">{result?.complaint_id ?? 'UCCP-2026-XXXXXX'}</p>
            {result?.authority?.department && (
              <div className="bg-secondary/50 rounded-xl p-4 mb-4 max-w-sm mx-auto text-left">
                <p className="text-xs text-muted-foreground mb-1">Assigned Authority</p>
                <p className="text-sm font-medium">{result.authority.department}</p>
                {result.authority.officer_name && <p className="text-xs text-muted-foreground">{result.authority.officer_name}</p>}
                <div className="flex flex-wrap gap-2 mt-2">
                  {result.authority.phone && <Badge variant="outline" className="text-xs gap-1"><Phone className="h-3 w-3" />{result.authority.phone}</Badge>}
                  {result.authority.email && <Badge variant="outline" className="text-xs gap-1"><Mail className="h-3 w-3" />{result.authority.email}</Badge>}
                  {result.authority.portal_url && (
                    <a href={result.authority.portal_url} target="_blank" rel="noopener noreferrer">
                      <Badge variant="outline" className="text-xs gap-1"><Globe className="h-3 w-3" />Portal</Badge>
                    </a>
                  )}
                </div>
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={() => onNavigate('track')} className="gap-1"><Search className="h-4 w-4" /> Track</Button>
              {pdfUrl && (
                <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="gap-1"><Download className="h-4 w-4" /> Download PDF</Button>
                </a>
              )}
              <Button onClick={() => { setStep(1); setResult(null); setDescription(''); setFiles([]); setError(null); setPdfUrl(null) }} className="gap-1">
                <FileText className="h-4 w-4" /> File Another
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default HomeSection
