import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Mail, Lock, User } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { useAuth } from "@/hooks/useAuth";
import { APP_ROUTES } from "@/constants/appRoutes";

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: "", email: "", password: "", confirmPassword: "" } });

  const onSubmit = async (values) => {
    setFormError(null);
    try {
      await registerUser({ ...values, remember: true });
      toast.success("Account created — welcome to DataViz");
      const redirectTo = location.state?.from?.pathname || APP_ROUTES.dashboardHome;
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(error.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold text-foreground">Create your account</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Already have one?{" "}
        <Link to={APP_ROUTES.login} className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        {formError && (
          <p role="alert" className="rounded-lg bg-danger-wash px-3 py-2 text-sm text-danger">
            {formError}
          </p>
        )}

        <Input
          label="Full name"
          icon={User}
          autoComplete="name"
          placeholder="Ada Lovelace"
          error={errors.name?.message}
          {...register("name", { required: "Name is required" })}
        />

        <Input
          label="Email"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register("email", {
            required: "Email is required",
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" },
          })}
        />

        <Input
          label="Password"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          {...register("password", {
            required: "Password is required",
            minLength: { value: 8, message: "Use at least 8 characters" },
          })}
        />

        <Input
          label="Confirm password"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword", {
            required: "Confirm your password",
            validate: (value) => value === watch("password") || "Passwords don't match",
          })}
        />

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Create account
        </Button>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs uppercase tracking-wide text-faint-foreground">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton className="mt-6" />

      <p className="mt-8 text-center text-xs text-faint-foreground">
        By creating an account you agree to DataViz's Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}
