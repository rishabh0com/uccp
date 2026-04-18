import { authMiddleware } from 'lyzr-architect'
import getComplaintModel from '@/models/complaint'
import { NextRequest, NextResponse } from 'next/server'

export const GET = authMiddleware(async (req: NextRequest) => {
  try {
    const Complaint = await getComplaintModel()
    const complaints = await Complaint.find({}).sort({ created_at: -1 })
    return NextResponse.json({ success: true, data: complaints })
  } catch (err: any) {
    console.error('[API] GET /api/complaints error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 400 })
  }
})

export const POST = authMiddleware(async (req: NextRequest) => {
  try {
    const Complaint = await getComplaintModel()
    const body = await req.json()
    const { getCurrentUserId } = await import('lyzr-architect')
    const complaint = await Complaint.create({ ...body, owner_user_id: getCurrentUserId() })
    return NextResponse.json({ success: true, data: complaint }, { status: 201 })
  } catch (err: any) {
    console.error('[API] POST /api/complaints error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 400 })
  }
})
