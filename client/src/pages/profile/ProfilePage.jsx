import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { ArrowLeft, Camera } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Spinner } from "@/components/ui/Spinner";
import { useAuth } from "@/hooks/useAuth";
import * as authService from "@/services/authService";
import { APP_ROUTES } from "@/constants/appRoutes";

function AvatarUploader() {
  const { user, refresh } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image too large. Maximum size is 2MB.");
      return;
    }
    setIsUploading(true);
    try {
      await authService.uploadAvatar(file);
      await refresh();
      toast.success("Profile photo updated");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <Avatar name={user?.name} src={user?.profilePicture} size="xl" />
        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-foreground/40">
            <Spinner size={20} className="text-white" />
          </div>
        )}
      </div>
      <div>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.gif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />
        <Button variant="outline" size="sm" icon={Camera} onClick={() => inputRef.current?.click()}>
          Change photo
        </Button>
        <p className="mt-1.5 text-xs text-muted-foreground">JPG, PNG, WEBP or GIF — up to 2MB</p>
      </div>
    </div>
  );
}

function NameForm() {
  const { user, refresh } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: { name: user?.name || "" } });

  const onSubmit = async (values) => {
    try {
      await authService.updateProfile(values);
      await refresh();
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Full name"
        error={errors.name?.message}
        {...register("name", { required: "Name can't be empty" })}
      />
      <Input label="Email" value={user?.email || ""} disabled hint="Email can't be changed yet." />
      <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
        Save changes
      </Button>
    </form>
  );
}

function PasswordForm() {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" } });

  const onSubmit = async (values) => {
    try {
      await authService.changePassword(values);
      toast.success("Password updated");
      reset();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Current password"
        type="password"
        error={errors.currentPassword?.message}
        {...register("currentPassword", { required: "Enter your current password" })}
      />
      <Input
        label="New password"
        type="password"
        error={errors.newPassword?.message}
        {...register("newPassword", {
          required: "Enter a new password",
          minLength: { value: 8, message: "Use at least 8 characters" },
        })}
      />
      <Input
        label="Confirm new password"
        type="password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword", {
          required: "Confirm your new password",
          validate: (value) => value === watch("newPassword") || "Passwords don't match",
        })}
      />
      <Button type="submit" isLoading={isSubmitting}>
        Update password
      </Button>
    </form>
  );
}

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <Link
        to={APP_ROUTES.dashboardHome}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back
      </Link>
      <h1 className="mt-3 text-2xl font-semibold text-foreground">Profile</h1>

      <Card className="mt-6 p-6">
        <AvatarUploader />
      </Card>

      <Card className="mt-6 p-6">
        <h2 className="mb-4 text-sm font-semibold text-foreground">Account details</h2>
        <NameForm />
      </Card>

      <Card className="mt-6 p-6">
        <h2 className="mb-4 text-sm font-semibold text-foreground">Change password</h2>
        <PasswordForm />
      </Card>
    </div>
  );
}
