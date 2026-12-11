import { Component } from 'react'
import { ErrorState } from './StateViews.jsx'

export default class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) {
      return (
        <div className="page">
          <ErrorState title="This page could not load" text="Check your connection and try again." onRetry={() => this.setState({ failed: false })} />
        </div>
      )
    }
    return this.props.children
  }
}
