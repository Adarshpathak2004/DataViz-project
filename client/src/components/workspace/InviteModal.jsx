import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Check, Copy, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import * as workspaceService from "@/services/workspaceService";

export function InviteModal({ workspaceId, onClose }) {
  const [inviteLink, setInviteLink] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    workspaceService
      .createInvite(workspaceId)
      .then((data) => setInviteLink(data.inviteLink))
      .catch((err) => setError(err.message));
  }, [workspaceId]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    toast.success("Invite link copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal onClose={onClose}>
      <Card className="w-full max-w-md p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Invite to workspace</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">
          Anyone with this link can request to join. You'll approve each request and choose
          their role before they get access.
        </p>

        <div className="mt-5">
          {error && <p className="text-sm text-danger">{error}</p>}
          {!error && !inviteLink && (
            <div className="flex items-center justify-center py-4">
              <Spinner />
            </div>
          )}
          {inviteLink && (
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={inviteLink}
                onFocus={(e) => e.target.select()}
                className="h-10 flex-1 rounded-lg border border-border bg-background-subtle px-3 text-sm text-foreground"
              />
              <Button variant="outline" size="md" onClick={handleCopy} icon={copied ? Check : Copy}>
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          )}
        </div>
      </Card>
    </Modal>
  );
}
