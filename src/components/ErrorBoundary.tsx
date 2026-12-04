import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex h-[100dvh] w-full items-center justify-center bg-[#050507] p-6 text-white"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141418] p-6 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#7C3AED] text-xl font-bold text-white">
              !
            </div>
            <h2 className="text-lg font-bold">حدث خطأ غير متوقع في المعالجة</h2>
            <p className="mt-2 text-sm text-zinc-400 math-ltr">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-5 w-full rounded-xl bg-[#7C3AED] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#6D28D9]"
            >
              إعادة تشغيل الواجهة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
