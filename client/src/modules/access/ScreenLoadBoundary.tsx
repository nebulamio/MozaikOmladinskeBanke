import { Component, type ReactNode } from "react";
import { LoadError } from "../../components/ui/LoadError";

/**
 * Hvata svaku grešku pri otvaranju ekrana; najčešća je da se kod ekrana nije preuzeo (nema mreže ili je izašla
 * nova verzija). Ponovni pokušaj zato učitava stranicu iznova.
 */
export class ScreenLoadBoundary extends Component<{ children: ReactNode }, { error: unknown }> {
  state: { error: unknown } = { error: undefined };

  static getDerivedStateFromError(error: unknown): { error: unknown } {
    return { error };
  }

  render(): ReactNode {
    if (this.state.error === undefined) return this.props.children;
    return <LoadError error={this.state.error} onRetry={() => window.location.reload()} />;
  }
}
