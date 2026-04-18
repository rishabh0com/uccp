'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent } from '@/lib/aiAgent'
import { Loader2, Mic, MicOff, Phone, Mail, ArrowLeft, Search, CheckCircle, Clock, AlertTriangle, ChevronRight, FileText, Download, User, Edit, Globe, MessageSquare } from 'lucide-react'

// ----- VOICE FILING -----

const VOICE_AGENT_ID = '69e32f9c7b7a3e70a55b4644'

interface VoiceProps {
  onNavigate: (screen: string) => void
}

interface TranscriptMsg {
  role: 'user' | 'agent' | 'system'
  text: string
}

export function VoiceFilingSection({ onNavigate }: VoiceProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [transcript, setTranscript] = useState<TranscriptMsg[]>([])
  const [status, setStatus] = useState('Click the microphone to start')
  const [error, setError] = useState<string | null>(null)

  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const silentGainRef = useRef<GainNode | null>(null)
  const nextPlayTimeRef = useRef(0)
  const isMutedRef = useRef(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [transcript])

  const startSession = async () => {
    setError(null)
    setStatus('Connecting...')
    try {
      const res = await fetch('https://voice-sip.studio.lyzr.ai/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: VOICE_AGENT_ID }),
      })
      const data = await res.json()
      if (!data.wsUrl) throw new Error('No WebSocket URL received')

      const sampleRate = data.audioConfig?.sampleRate ?? 24000

      const ac = new AudioContext({ sampleRate })
      audioContextRef.current = ac
      nextPlayTimeRef.current = 0

      const ws = new WebSocket(data.wsUrl)
      wsRef.current = ws

      ws.onopen = async () => {
        setIsConnected(true)
        setStatus('Connected - speak now')
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: { sampleRate, channelCount: 1, echoCancellation: true, noiseSuppression: true } })
          streamRef.current = stream
          const source = ac.createMediaStreamSource(stream)
          sourceRef.current = source

          const processor = ac.createScriptProcessor(4096, 1, 1)
          processorRef.current = processor

          const silentGain = ac.createGain()
          silentGain.gain.value = 0
          silentGain.connect(ac.destination)
          silentGainRef.current = silentGain

          source.connect(processor)
          processor.connect(silentGain)

          processor.onaudioprocess = (e) => {
            if (isMutedRef.current || ws.readyState !== WebSocket.OPEN) return
            const inputData = e.inputBuffer.getChannelData(0)
            const pcm16 = new Int16Array(inputData.length)
            for (let i = 0; i < inputData.length; i++) {
              const s = Math.max(-1, Math.min(1, inputData[i]))
              pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
            }
            const base64 = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)))
            ws.send(JSON.stringify({ type: 'audio', audio: base64, sampleRate }))
          }
          setIsRecording(true)
        } catch (micErr: any) {
          setError('Microphone access denied')
          setStatus('Microphone error')
        }
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          if (msg.type === 'audio' && msg.audio && ac) {
            const binary = atob(msg.audio)
            const bytes = new Uint8Array(binary.length)
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
            const pcm16 = new Int16Array(bytes.buffer)
            const float32 = new Float32Array(pcm16.length)
            for (let i = 0; i < pcm16.length; i++) float32[i] = pcm16[i] / 32768

            const buffer = ac.createBuffer(1, float32.length, sampleRate)
            buffer.getChannelData(0).set(float32)
            const sourceNode = ac.createBufferSource()
            sourceNode.buffer = buffer
            sourceNode.connect(ac.destination)
            const now = ac.currentTime
            const startTime = Math.max(now, nextPlayTimeRef.current)
            sourceNode.start(startTime)
            nextPlayTimeRef.current = startTime + buffer.duration
          } else if (msg.type === 'transcript') {
            const role = msg.role === 'user' ? 'user' : 'agent'
            setTranscript(prev => [...prev, { role, text: msg.text || msg.content || '' }])
          } else if (msg.type === 'thinking') {
            setStatus('Agent is thinking...')
          } else if (msg.type === 'error') {
            setError(msg.message || 'Voice agent error')
          } else if (msg.type === 'clear') {
            nextPlayTimeRef.current = 0
          }
        } catch {}
      }

      ws.onerror = () => { setError('WebSocket connection error'); setStatus('Disconnected') }
      ws.onclose = () => { setIsConnected(false); setIsRecording(false); setStatus('Session ended') }

    } catch (err: any) {
      setError(err?.message ?? 'Failed to start voice session')
      setStatus('Connection failed')
    }
  }

  const stopSession = () => {
    processorRef.current?.disconnect()
    sourceRef.current?.disconnect()
    silentGainRef.current?.disconnect()
    streamRef.current?.getTracks().forEach(t => t.stop())
    wsRef.current?.close()
    audioContextRef.current?.close()
    setIsConnected(false)
    setIsRecording(false)
    nextPlayTimeRef.current = 0
    setStatus('Session ended')
  }

  useEffect(() => { return () => { stopSession() } }, [])

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => onNavigate('home')}><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-2xl font-semibold">Voice Filing</h1>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />{error}
        </div>
      )}

      <Card className="bg-white/75 backdrop-blur-md border-white/20">
        <CardContent className="pt-6">
          <div className="text-center mb-6">
            <button
              onClick={isConnected ? stopSession : startSession}
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all mx-auto ${isConnected ? 'bg-red-100 hover:bg-red-200 shadow-lg shadow-red-200/50' : 'bg-primary/10 hover:bg-primary/20 shadow-lg shadow-primary/20'} ${isRecording && !isMuted ? 'animate-pulse' : ''}`}
            >
              {isConnected ? <MicOff className="h-10 w-10 text-red-600" /> : <Mic className="h-10 w-10 text-primary" />}
            </button>
            <p className="mt-3 text-sm text-muted-foreground">{status}</p>
            {isConnected && (
              <div className="flex justify-center gap-2 mt-3">
                <Button variant="outline" size="sm" onClick={() => setIsMuted(!isMuted)}>
                  {isMuted ? <><MicOff className="h-4 w-4 mr-1" /> Unmute</> : <><Mic className="h-4 w-4 mr-1" /> Mute</>}
                </Button>
              </div>
            )}
          </div>

          <Separator className="my-4" />

          <div ref={scrollRef} className="h-64 overflow-y-auto space-y-3 p-2">
            {transcript.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">Conversation will appear here...</p>
            ) : (
              transcript.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground'}`}>
                    {msg.text}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="text-center mt-4">
            <Button variant="ghost" size="sm" onClick={() => onNavigate('file')} className="gap-1">
              <FileText className="h-4 w-4" /> Switch to text filing
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ----- COMPLAINT TRACKING -----

const TRACKING_ID = '69e32f9c15eab13e047dda92'

interface TrackingProps {
  onNavigate: (screen: string) => void
  showSample: boolean
}

interface TrackingResult {
  complaint_id?: string
  current_status?: string
  status_description?: string
  filed_date?: string
  last_updated?: string
  timeline?: { date?: string; status?: string; action?: string; remarks?: string; updated_by?: string }[]
  authority_details?: { department?: string; officer_name?: string; contact?: string }
  next_steps?: string
  can_escalate?: boolean
  escalation_info?: string
}

const SAMPLE_TRACKING: TrackingResult = {
  complaint_id: 'UCCP-2026-000142',
  current_status: 'Under Review',
  status_description: 'Your complaint has been assigned to the Municipal Corporation and is currently under review.',
  filed_date: '2026-04-10',
  last_updated: '2026-04-16',
  timeline: [
    { date: '2026-04-10', status: 'Filed', action: 'Complaint registered', remarks: 'Auto-classified as Infrastructure', updated_by: 'System' },
    { date: '2026-04-11', status: 'Assigned', action: 'Routed to Municipal Corporation', remarks: 'High severity flagged', updated_by: 'System' },
    { date: '2026-04-14', status: 'Under Review', action: 'Officer assigned', remarks: 'Inspection scheduled', updated_by: 'Suresh Kumar' },
  ],
  authority_details: { department: 'Municipal Corporation, Pune', officer_name: 'Suresh Kumar', contact: '+91-20-25501000' },
  next_steps: 'Site inspection scheduled for April 18, 2026. You will be notified once the inspection report is filed.',
  can_escalate: true,
  escalation_info: 'You can escalate this complaint to the District Collector if not resolved within 15 days.',
}

export function TrackingSection({ onNavigate, showSample }: TrackingProps) {
  const [searchId, setSearchId] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TrackingResult | null>(showSample ? SAMPLE_TRACKING : null)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async () => {
    if (!searchId.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const agentResult = await callAIAgent(`Track complaint: ${searchId.trim()}`, TRACKING_ID)
      if (agentResult.success) {
        setResult((agentResult?.response?.result ?? {}) as TrackingResult)
      } else {
        setError(agentResult?.error ?? 'Could not find complaint')
      }
    } catch (err: any) {
      setError(err?.message ?? 'Tracking failed')
    } finally {
      setLoading(false)
    }
  }

  const statusColor = (s?: string) => {
    if (!s) return 'bg-gray-100 text-gray-700'
    const lower = s.toLowerCase()
    if (lower.includes('resolved')) return 'bg-green-100 text-green-700'
    if (lower.includes('review') || lower.includes('assigned')) return 'bg-blue-100 text-blue-700'
    if (lower.includes('filed')) return 'bg-yellow-100 text-yellow-700'
    if (lower.includes('escalat')) return 'bg-red-100 text-red-700'
    return 'bg-gray-100 text-gray-700'
  }

  const timeline = Array.isArray(result?.timeline) ? result.timeline : []

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => onNavigate('home')}><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-2xl font-semibold">Track Complaint</h1>
      </div>

      <Card className="bg-white/75 backdrop-blur-md border-white/20 mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Input
              placeholder="Enter Complaint ID (e.g., UCCP-2026-000142)"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={loading || !searchId.trim()} className="gap-1">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Track
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />{error}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <Card className="bg-white/75 backdrop-blur-md border-white/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-lg font-semibold">{result?.complaint_id ?? 'N/A'}</p>
                  <p className="text-xs text-muted-foreground">Filed: {result?.filed_date ?? 'N/A'} | Updated: {result?.last_updated ?? 'N/A'}</p>
                </div>
                <Badge className={`${statusColor(result?.current_status)} text-sm`}>{result?.current_status ?? 'Unknown'}</Badge>
              </div>
              {result?.status_description && <p className="text-sm text-muted-foreground mb-4">{result.status_description}</p>}
              {result?.authority_details?.department && (
                <div className="bg-secondary/50 rounded-lg p-3 mb-4">
                  <p className="text-xs text-muted-foreground">Assigned Authority</p>
                  <p className="text-sm font-medium">{result.authority_details.department}</p>
                  {result.authority_details.officer_name && <p className="text-xs">{result.authority_details.officer_name}</p>}
                  {result.authority_details.contact && <Badge variant="outline" className="mt-1 text-xs gap-1"><Phone className="h-3 w-3" />{result.authority_details.contact}</Badge>}
                </div>
              )}
            </CardContent>
          </Card>

          {timeline.length > 0 && (
            <Card className="bg-white/75 backdrop-blur-md border-white/20">
              <CardHeader><CardTitle className="text-base">Timeline</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-0">
                  {timeline.map((entry, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full ${i === 0 ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                        {i < timeline.length - 1 && <div className="w-0.5 flex-1 bg-border" />}
                      </div>
                      <div className="pb-6">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{entry?.status ?? ''}</p>
                          <span className="text-xs text-muted-foreground">{entry?.date ?? ''}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{entry?.action ?? ''}</p>
                        {entry?.remarks && <p className="text-xs text-muted-foreground mt-0.5">{entry.remarks}</p>}
                        {entry?.updated_by && <p className="text-xs text-muted-foreground">by {entry.updated_by}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {(result?.next_steps || result?.can_escalate) && (
            <Card className="bg-white/75 backdrop-blur-md border-white/20">
              <CardContent className="pt-6">
                {result?.next_steps && (
                  <div className="mb-3">
                    <p className="text-xs text-muted-foreground font-medium mb-1">Next Steps</p>
                    <p className="text-sm">{result.next_steps}</p>
                  </div>
                )}
                {result?.can_escalate && result?.escalation_info && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <p className="text-xs font-medium text-amber-700 mb-1">Escalation Available</p>
                    <p className="text-xs text-amber-600">{result.escalation_info}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

// ----- PROFILE -----

interface ProfileProps {
  complaints: any[]
  onNavigate: (screen: string) => void
  showSample: boolean
}

export function ProfileSection({ complaints, onNavigate, showSample }: ProfileProps) {
  const displayComplaints = showSample
    ? [
        { complaint_id: 'UCCP-2026-000142', category: 'Infrastructure', status: 'Under Review', severity: 'High', created_at: '2026-04-15', pdf_url: '' },
        { complaint_id: 'UCCP-2026-000138', category: 'Environmental', status: 'Assigned', severity: 'Medium', created_at: '2026-04-14', pdf_url: '' },
        { complaint_id: 'UCCP-2026-000135', category: 'Digital Fraud', status: 'Resolved', severity: 'Critical', created_at: '2026-04-12', pdf_url: 'https://example.com/report.pdf' },
      ]
    : (Array.isArray(complaints) ? complaints : [])

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => onNavigate('home')}><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-2xl font-semibold">My Profile</h1>
      </div>

      <Card className="bg-white/75 backdrop-blur-md border-white/20 mb-6">
        <CardHeader><CardTitle className="text-lg">My Complaints</CardTitle><CardDescription>{displayComplaints.length} complaint(s) filed</CardDescription></CardHeader>
        <CardContent>
          {displayComplaints.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">No complaints filed yet</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => onNavigate('file')}>File Your First Complaint</Button>
            </div>
          ) : (
            <div className="space-y-2">
              {displayComplaints.map((c: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{c?.complaint_id ?? 'N/A'}</p>
                      <Badge variant="outline" className="text-xs">{c?.category ?? ''}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">Filed: {c?.created_at ?? 'N/A'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={c?.severity === 'Critical' ? 'destructive' : 'secondary'} className="text-xs">{c?.severity ?? ''}</Badge>
                    <Badge variant="outline" className="text-xs">{c?.status ?? ''}</Badge>
                    {c?.pdf_url && (
                      <a href={c.pdf_url} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="icon" className="h-7 w-7"><Download className="h-3.5 w-3.5" /></Button>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default VoiceFilingSection
