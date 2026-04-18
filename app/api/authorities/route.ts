import { authMiddleware } from 'lyzr-architect'
import getAuthorityModel from '@/models/authority'
import { NextRequest, NextResponse } from 'next/server'

export const GET = authMiddleware(async (req: NextRequest) => {
  try {
    const Authority = await getAuthorityModel()
    const authorities = await Authority.find({}).sort({ created_at: -1 })
    return NextResponse.json({ success: true, data: authorities })
  } catch (err: any) {
    console.error('[API] GET /api/authorities error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 400 })
  }
})

export const POST = authMiddleware(async (req: NextRequest) => {
  try {
    const Authority = await getAuthorityModel()
    const body = await req.json()
    const { getCurrentUserId } = await import('lyzr-architect')
    const authority = await Authority.create({ ...body, owner_user_id: getCurrentUserId() })
    return NextResponse.json({ success: true, data: authority }, { status: 201 })
  } catch (err: any) {
    console.error('[API] POST /api/authorities error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 400 })
  }
})
