import { NextRequest, NextResponse } from 'next/server'
import { insertMusicGroup, listMusicGroupsFromDatabase } from '@/lib/music-group-repository'
import { matchesMusicGroupSearch, normalizeMusicGroupSort, sortMusicGroups } from '@/lib/music-group-query'
import { validateMusicGroupPayload } from '@/lib/validation'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const searchQuery = request.nextUrl.searchParams.get('q') ?? ''
  const sort = normalizeMusicGroupSort(request.nextUrl.searchParams.get('sort'))
  const groups = (await listMusicGroupsFromDatabase()).filter((group) =>
    matchesMusicGroupSearch(group, searchQuery)
  )
  const sortedGroups = sortMusicGroups(groups, sort)

  return NextResponse.json({ data: sortedGroups })
}

export async function POST(request: Request) {
  const payload: unknown = await request.json().catch(() => null)
  const validation = validateMusicGroupPayload(payload)

  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 })
  }

  const group = await insertMusicGroup(validation.data)

  return NextResponse.json({ data: group }, { status: 201 })
}
