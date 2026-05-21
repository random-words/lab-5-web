import type { MusicGroup, MusicGroupFormState, MusicGroupInput } from '@/types/music-group'

export const emptyMusicGroupFormState: MusicGroupFormState = {
  name: '',
  members: '',
  foundedYear: ''
}

export const musicGroupToFormState = (group: MusicGroup): MusicGroupFormState => ({
  name: group.name,
  members: group.members.join(', '),
  foundedYear: String(group.foundedYear)
})

export const formStateToMusicGroupInput = (form: MusicGroupFormState): MusicGroupInput => ({
  name: form.name.trim(),
  members: form.members
    .split(',')
    .map((member) => member.trim())
    .filter(Boolean),
  foundedYear: Number.parseInt(form.foundedYear, 10)
})
