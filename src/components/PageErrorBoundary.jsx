import { Component } from 'react'

export default class PageErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error, info) {
    console.error('LinguaMaster page render failed', error, info)
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="lm-page-error" role="alert">
        <span className="lm-page-error-icon" aria-hidden="true">🛠️</span>
        <h2>გვერდის ჩატვირთვა ვერ მოხერხდა</h2>
        <p>სცადე თავიდან. თუ შეცდომა განმეორდება, შეგიძლია მთავარ გვერდზე დაბრუნდე — შენი შენახული სასწავლო პროგრესი არ წაიშლება.</p>
        <div className="lm-page-error-actions">
          <button type="button" onClick={() => this.setState({ failed: false })}>↻ ხელახლა ცდა</button>
          <button type="button" onClick={this.props.onHome}>🏠 მთავარზე დაბრუნება</button>
        </div>
      </div>
    )
  }
}
