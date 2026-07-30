import { AlertTriangle, RefreshCw } from "lucide-react";

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="glass mx-auto max-w-md rounded-3xl p-8 text-center">
      <AlertTriangle className="mx-auto h-9 w-9 text-destructive" aria-hidden />
      <h2 className="mt-3 font-display text-lg font-bold">Weather data unavailable</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {message ?? "We couldn't reach the weather service. Check your connection and try again."}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform hover:scale-105"
        >
          <RefreshCw className="h-4 w-4" aria-hidden />
          Try again
        </button>
      )}
    </div>
  );
}
