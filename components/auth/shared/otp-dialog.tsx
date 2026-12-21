import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";

import { toast } from "sonner";
import { OtpVerifyEndpoint, verifyOtp } from "@/lib/auth-actions";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import AuthSubmitBtn from "./auth-submit-btn";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { FieldError } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { OTPForm, otpSchema } from "@/types/auth";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function OTPDialog({
  endPoint,
  subtitle,
  resendOTP,
  extraData,
  loadingResendOTP = false,
}: {
  endPoint: OtpVerifyEndpoint;
  subtitle: string;
  resendOTP?: () => void;
  extraData?: Record<string, string>;
  loadingResendOTP?: boolean;
}) {
  const router = useRouter();
  const t = useTranslations("Login");
  const tFields = useTranslations("Fields");

  const {
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<OTPForm>({
    resolver: zodResolver(otpSchema(tFields)),
    defaultValues: {
      code: "",
    },
  });

  const onSubmit: SubmitHandler<OTPForm> = async (data) => {
    const result = await verifyOtp(endPoint, { ...data, ...extraData }).catch(
      () => ({ success: false as const, errors: undefined }),
    );

    if (result.success) {
      toast.success(tFields("Messages.SignInSuccess"));
      router.push("/");
      return;
    }

    if (result.errors && Object.keys(result.errors).length > 0) {
      Object.entries(result.errors).forEach(([field, message]) => {
        toast.error(message);
        setError(field as keyof OTPForm, { type: "server", message });
      });
      return;
    }

    toast.error(tFields("Errors.InvalidOTP"));
  };

  return (
    <DialogContent className="sm:max-w-sm">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col items-center gap-4"
      >
        <DialogHeader>
          <DialogTitle className="text-center mb-2">
            {t("EnterOTP")}
          </DialogTitle>
          <DialogDescription className="text-center text-sm flex flex-col gap-1">
            <span>{subtitle}</span>
          </DialogDescription>
        </DialogHeader>

        <Controller
          control={control}
          name="code"
          render={({ field }) => (
            <InputOTP
              maxLength={6}
              value={field.value}
              onChange={field.onChange}
              pattern={REGEXP_ONLY_DIGITS}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          )}
        />

        <FieldError errors={[errors.code]} />
        <div className="space-x-2">
          <AuthSubmitBtn isLoading={isSubmitting} label={t("VerifyOTP")} />

          {resendOTP && (
            <Button
              variant="ghost"
              aria-label="Resend OTP"
              type="button"
              className="h-12 text-base text-foreground font-semibold bg-primary hover:bg-primary cursor-pointer px-4"
              onClick={resendOTP}
            >
              {loadingResendOTP ? <Spinner /> : "Resend OTP"}
            </Button>
          )}
        </div>
      </form>
    </DialogContent>
  );
}
