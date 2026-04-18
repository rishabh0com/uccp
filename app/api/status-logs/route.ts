import { authMiddleware } from 'lyzr-architect'
import getStatusLogModel from '@/models/statusLog'
import { NextRequest, NextResponse } from 'next/server'

export const GET = authMiddleware(async (req: NextRequest) => {
  try {
    const StatusLog = await getStatusLogModel()
    const url = new URL(req.url)
    const complaintId = url.searchParams.get('complaint_id')
    const query = complaintId ? { complaint_id: complaintId } : {}
    const logs = await StatusLog.find(query).sort({ created_at: -1 })
    return NextResponse.json({ success: true, data: logs })
  } catch (err: any) {
    console.error('[API] GET /api/status-logs error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 400 })
  }
})

export const POST = authMiddleware(async (req: NextRequest) => {
  try {
    const StatusLog = await getStatusLogModel()
    const body = await req.json()
    const { getCurrentUserId } = await import('lyzr-architect')
    const log = await StatusLog.create({ ...body, owner_user_id: getCurrentUserId() })
    return NextResponse.json({ success: true, data: log }, { status: 201 })
  } catch (err: any) {
    console.error('[API] POST /api/status-logs error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 400 })
  }
})
