import { Component } from 'react';
import styles from './ErrorBoundary.module.css';

// A page that fails to load after a new deploy is almost always an old cached file, so a reload fixes it.
const isStaleChunk = (error) => /dynamically imported module|Failed to fetch|Importing a module script failed/i.test(error?.message || '');

/*
 * Catches a crash anywhere below it and shows a friendly message with a reload button,
 * instead of a blank white page.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Page crashed:', error, info?.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className={styles.page} role="alert">
        <span className={styles.icon} aria-hidden="true">🐾</span>
        <h1 className={styles.title}>Something went wrong</h1>
        <p className={styles.text}>
          {isStaleChunk(error)
            ? 'The site was just updated. Reload the page to get the latest version.'
            : 'Sorry, this page hit a snag. Reloading usually sorts it out.'}
        </p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload the page</button>
      </div>
    );
  }
}
