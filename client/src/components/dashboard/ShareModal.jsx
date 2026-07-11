import { useState } from "react";
import toast from "react-hot-toast";
import { Check, Copy, Globe, Lock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import * as dashboardService from "@/services/dashboardService";

export function ShareModal({ dashboardId, dashboard, onClose, onUpdated }) {
  const [isBusy, setIsBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = dashboard.shareToken
    ? `${window.location.origin}/share/${dashboard.shareToken}`
    : null;

  const handleEnable = async () => {
    setIsBusy(true);
    try {
      const data = await dashboardService.shareDashboard(dashboardId);
      onUpdated({ isPublic: true, shareToken: data.shareToken });
      toast.success("Sharing enabled");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleDisable = async () => {
    setIsBusy(true);
    try {
      await dashboardService.unshareDashboard(dashboardId);
      onUpdated({ isPublic: false });
      toast.success("Sharing turned off");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success("Link copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal onClose={onClose}>
      <Card className="w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-foreground">Share dashboard</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Anyone with the link can view a read-only copy of this dashboard — no sign-in required.
          Editing still requires being a workspace member.
        </p>

        <div className="mt-5 flex items-center gap-3 rounded-lg border border-border bg-background-subtle p-3">
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
              dashboard.isPublic ? "bg-success-wash text-success" : "bg-muted text-muted-foreground"
            }`}
          >
            {dashboard.isPublic ? <Globe className="size-4" /> : <Lock className="size-4" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">
              {dashboard.isPublic ? "Public — anyone with the link can view" : "Private"}
            </p>
            <p className="text-xs text-muted-foreground">
              {dashboard.isPublic ? "Turn off to make it private again" : "Only workspace members can see this"}
            </p>
          </div>
          <Button
            size="sm"
            variant={dashboard.isPublic ? "outline" : "primary"}
            isLoading={isBusy}
            onClick={dashboard.isPublic ? handleDisable : handleEnable}
          >
            {dashboard.isPublic ? "Turn off" : "Enable"}
          </Button>
        </div>

        {dashboard.isPublic && shareUrl && (
          <div className="mt-4 flex items-center gap-2">
            <input
              readOnly
              value={shareUrl}
              onFocus={(e) => e.target.select()}
              className="h-10 flex-1 rounded-lg border border-border bg-card px-3 text-sm text-foreground"
            />
            <Button variant="outline" onClick={handleCopy} icon={copied ? Check : Copy}>
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        )}
      </Card>
    </Modal>
  );
}
