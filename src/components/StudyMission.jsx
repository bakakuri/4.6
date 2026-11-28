import { useState } from 'react'

const plan = [
  { icon: '/images/3d-cards.png', title: '10 ახალი სიტყვა', description: 'დაათვალიერე ბარათები და შეაფასე ცოდნა', route: 'flashcards', minutes: '10–15 წთ' },
  { icon: '/images/3d-book.png', title: 'გრამატიკის თემა', description: 'წაიკითხე ახსნა და გააკეთე მაგალითები', route: 'grammar', minutes: '15 წთ' },
  { icon: '/images/3d-headphones.png', title: 'პრაქტიკა და მოსმენა', description: 'აირჩიე სავარჯიშო და შეამოწმე პასუხები', route: 'exercises', minutes: '10–15 წთ' },
]

export default function StudyMission({ daily = 0, goal = 10, onNav }) {
  const [open, setOpen] = useState(true)
  const reached = Number(daily) >= Number(goal)
  return (
    <section className="lm40-mission lm-card" aria-labelledby="lm40-mission-title">
      <div className="lm40-mission-top">
        <div>
          <div className="lm-eyebrow">YOUR DAILY ROUTINE · 35–45 MIN</div>
          <h2 id="lm40-mission-title">დღის სასწავლო გეგმა <span aria-hidden="true">✦</span></h2>
          <p>{reached ? 'სიტყვების დღიური მიზანი შესრულებულია! შეგიძლია გრამატიკით ან პრაქტიკით გააგრძელო.' : 'აირჩიე ერთი ნაბიჯი და გააგრძელე შენი ტემპით. დროები საორიენტაციოა.'}</p>
        </div>
        <button type="button" className="lm40-mission-toggle" aria-expanded={open}
          aria-controls="lm40-mission-steps" onClick={() => setOpen(v => !v)}>
          {open ? 'დამალვა −' : 'გეგმის ნახვა +'}
        </button>
      </div>
      {open && <div className="lm40-mission-grid" id="lm40-mission-steps">
        {plan.map((step, i) => (
          <button key={step.route} className="lm40-mission-step" onClick={() => onNav(step.route)} type="button">
            <img src={step.icon} alt="" loading="lazy" width="64" height="64" />
            <span className="lm40-mission-index">0{i + 1}</span>
            <strong>{step.title}</strong>
            <small>{step.description}</small>
            <em>{step.minutes} <span aria-hidden="true">→</span></em>
          </button>
        ))}
      </div>}
    </section>
  )
}
