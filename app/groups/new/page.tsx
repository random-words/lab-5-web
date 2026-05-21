import MusicGroupForm from '@/components/groups/MusicGroupForm'

export default function NewMusicGroupPage() {
  return (
    <section className="stack-lg form-page">
      <div>
        <span className="eyebrow">Створення</span>
        <h1>Нова музична група</h1>
        <p>Заповніть дані для нового запису.</p>
      </div>
      <MusicGroupForm mode="create" />
    </section>
  )
}
