import { Component } from 'react'
import AssetStatus from './AssetStatus'

class AssetErrorBoundary extends Component {
  state = { failed: false, retrying: false, resetKey: this.props.resetKey }
  mounted = false

  componentDidMount() {
    this.mounted = true
  }

  componentWillUnmount() {
    this.mounted = false
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  static getDerivedStateFromProps(props, state) {
    if (props.resetKey !== state.resetKey) {
      return { failed: false, retrying: false, resetKey: props.resetKey }
    }
    return null
  }

  retry = async () => {
    const resetKey = this.props.resetKey
    this.setState({ retrying: true })
    try {
      await this.props.onRetry?.()
      if (this.mounted && this.props.resetKey === resetKey)
        this.setState({ failed: false, retrying: false })
    } catch {
      if (this.mounted && this.props.resetKey === resetKey) this.setState({ retrying: false })
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <AssetStatus
          isDark={this.props.isDark}
          error={!this.state.retrying}
          onRetry={this.state.retrying ? undefined : this.retry}
        >
          {this.state.retrying
            ? 'Loading preview…'
            : `Could not load the ${this.props.label || 'preview'}. Please try again.`}
        </AssetStatus>
      )
    }
    return this.props.children
  }
}

export default AssetErrorBoundary
