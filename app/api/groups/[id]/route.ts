import { NextResponse } from 'next/server'
import { deleteMusicGroupById, findMusicGroupById, updateMusicGroupById } from '@/lib/music-group-repository'
import { validateMusicGroupPayload } from '@/lib/validation'

type RouteContext = {
  params: Promise<{ id: string }>
}

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params
  const group = await findMusicGroupById(id)

  if (!group) {
    return NextResponse.json({ error: 'Запис не знайдено.' }, { status: 404 })
  }

  return NextResponse.json({ data: group })
}

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params
  const existingGroup = await findMusicGroupById(id)

  if (!existingGroup) {
    return NextResponse.json({ error: 'Запис не знайдено.' }, { status: 404 })
  }

  const payload: unknown = await request.json().catch(() => null)
  const validation = validateMusicGroupPayload(payload)

  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 })
  }

  const group = await updateMusicGroupById(id, validation.data)

  if (!group) {
    return NextResponse.json({ error: 'Запис не знайдено.' }, { status: 404 })
  }

  return NextResponse.json({ data: group })
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params
  const deleted = await deleteMusicGroupById(id)

  if (!deleted) {
    return NextResponse.json({ error: 'Запис не знайдено.' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
