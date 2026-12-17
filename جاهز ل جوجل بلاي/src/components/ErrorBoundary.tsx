import { Component, type ErrorInfo, type ReactNode } from "react";
import { createBackup } from "../lib/backup";
import { recordError } from "../lib/diagnostics";

type Props = { children: ReactNode };
type State = { error: Error | null; backupDone: boolean; copied: boolean };

/**
 * شبكة أمان: لو أي حاجة في الواجهة وقعت، بدل الشاشة البيضا بنعرض رسالة هادية
 * وبنخلّي الشخص ينزّل نسخة من بياناته قبل ما يعيد التشغيل.
 * الشاشة دي عاملة بـ inline styles بس، عشان تشتغل حتى لو الـ CSS نفسه هو المشكلة.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, backupDone: false, copied: false };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    try {
      recordError(`${error.message} @ ${(info.componentStack ?? "").split("\n")[1]?.trim() ?? ""}`);
    } catch {
      // التشخيص مش لازم يوقّع شاشة الخطأ نفسها
    }
  }

  private downloadBackup = () => {
    try {
      const backup = createBackup(window.localStorage);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `masrofy-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.setState({ backupDone: true });
    } catch {
      this.setState({ backupDone: false });
    }
  };

  private copyDetails = async () => {
    const text = `مصروفي: ${this.state.error?.name ?? "Error"}: ${this.state.error?.message ?? ""}`;
    try {
      await navigator.clipboard.writeText(text);
      this.setState({ copied: true });
    } catch {
      this.setState({ copied: false });
    }
  };

  render() {
    if (!this.state.error) return this.props.children;

    const button = (primary: boolean) =>
      ({
        minHeight: 48,
        borderRadius: 14,
        border: primary ? "none" : "1px solid #CFC8F7",
        background: primary ? "#6747F5" : "#FFFFFF",
        color: primary ? "#FFFFFF" : "#4B31C6",
        fontWeight: 800,
        fontSize: 15,
        cursor: "pointer",
        width: "100%",
        fontFamily: "inherit",
      }) as const;

    return (
      <div
        role="alert"
        dir="rtl"
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          background: "#F7F6FF",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 420,
            width: "100%",
            background: "#FFFFFF",
            border: "1px solid #E4E0FA",
            borderRadius: 24,
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            textAlign: "right",
            color: "#1F1B3A",
          }}
        >
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>حصلت مشكلة غير متوقعة</h1>
          <p style={{ margin: 0, fontSize: 14, lineHeight: "23px", color: "#5B5780" }}>
            ماتقلقش، بياناتك لسه محفوظة على جهازك. أنصحك تنزّل نسخة احتياطية الأول، وبعدين تعيد المحاولة.
          </p>
          <button type="button" style={button(false)} onClick={this.downloadBackup}>
            {this.state.backupDone ? "تم تنزيل النسخة ✓" : "تنزيل نسخة احتياطية من بياناتي"}
          </button>
          <button type="button" style={button(true)} onClick={() => window.location.reload()}>
            إعادة المحاولة
          </button>
          <button
            type="button"
            onClick={this.copyDetails}
            style={{
              background: "none",
              border: "none",
              color: "#5B5780",
              fontSize: 12,
              textDecoration: "underline",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            {this.state.copied ? "اتنسخت تفاصيل المشكلة" : "انسخ تفاصيل المشكلة عشان تبعتها لنا"}
          </button>
        </div>
      </div>
    );
  }
}
