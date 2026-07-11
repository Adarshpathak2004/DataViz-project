import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import * as workspaceService from "@/services/workspaceService";

export function CreateWorkspaceModal({ onClose, onCreated }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: "", description: "" } });

  const onSubmit = async (values) => {
    try {
      const workspace = await workspaceService.createWorkspace(values);
      toast.success(`"${workspace.name}" is ready`);
      onCreated(workspace);
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <Modal onClose={onClose}>
      <Card className="w-full max-w-md p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">New workspace</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Input
            label="Workspace name"
            placeholder="Q3 Marketing Analytics"
            error={errors.name?.message}
            {...register("name", { required: "A workspace needs a name" })}
          />
          <Input
            label="Description (optional)"
            placeholder="What is this workspace for?"
            {...register("description")}
          />
          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Create workspace
          </Button>
        </form>
      </Card>
    </Modal>
  );
}
