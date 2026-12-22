"use client";

import {
  getOTPPhoneChange,
  postOTPPhoneChange,
  updateProfile,
} from "@/lib/account-actions";

import {
  Dialog,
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

import Image from "next/image";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { User } from "@/types/shared";
import { Button } from "../../ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { useEffect, useRef, useState } from "react";
import { Spinner } from "../../ui/spinner";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Separator } from "../../ui/separator";
import { Card, CardContent } from "../../ui/card";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import FormInput from "../../reusable/form/form-input";
import AuthSubmitBtn from "@/components/auth/shared/auth-submit-btn";
import { Account, accountSchema, OTPForm, otpSchema } from "@/types/account";
import { Field, FieldContent, FieldError, FieldLabel } from "../../ui/field";
import { useForm, SubmitHandler, Controller, useWatch } from "react-hook-form";
import { UserResponse } from "@/components/reusable/app-header";
import {
  PHONE_PREFIX_LABEL,
  toInternationalPhone,
  toLocalPhone,
} from "@/lib/phone";

export default function ProfileForm({
  user,
  stats,
  isEditMode,
}: {
  user: User;
  isEditMode: boolean;
  stats: UserResponse["data"]["stats"];
}) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("Account.Profile");
  const tFields = useTranslations("Fields");
  const tActions = useTranslations("Actions");
  const [openOTP, setOpenOTP] = useState(false);
  // Must match the form's default (`""` when the user has no phone), otherwise
  // every save is treated as a phone change and asks for an OTP.
  const [oldPhone, setOldPhone] = useState(toLocalPhone(user.phone));
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  // Release the object URL created for the selected photo's preview.
  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Account>({
    resolver: zodResolver(accountSchema(tFields)),
    defaultValues: {
      name: user.name,
      email: user.email,
      phone: toLocalPhone(user.phone),
      photo_url: user?.photo_url || "",
      locale: locale,
    },
  });

  const onSubmit: SubmitHandler<Account> = async (data) => {
    try {
      if (data.phone !== oldPhone) {
        const result = await getOTPPhoneChange(toInternationalPhone(data.phone));

        if (result.success) {
          setOpenOTP(true);
          setOldPhone(data.phone);
          return;
        }

        if (result.success === false) {
          toast.error(t("OTPRequestFailed"));
          return;
        }
      } else {
        const result = await updateProfile({
          ...data,
          phone: data.phone ? toInternationalPhone(data.phone) : data.phone,
        });

        if (result.success) {
          toast.success(t("UpdatedSuccessfully"));
          router.push("/account/profile");
          return;
        }

        if (result.success === false && result.errors) {
          Object.entries(result.errors).forEach(([field, message]) => {
            toast.error(message);
            setError(field as keyof Account, {
              type: "server",
              message,
            });
          });
          return;
        }

        toast.error("Error updating profile");
      }
    } catch {
      // The action itself failed (e.g. network error).
      toast.error("Error updating profile");
    }
  };

  const name = useWatch({
    control,
    name: "name",
  });

  const phone = useWatch({
    control,
    name: "phone",
  });

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 md:gap-6 mb-6">
        <div className="border border-border bg-primary/10 p-2 sm:p-4 grid place-content-center text-center rounded-full">
          <p className="text-lg font-semibold text-primary">{stats.orders}</p>
          <p className="text-xs text-foreground/60 mt-1">{t("Orders")}</p>
        </div>

        <div className="border border-border bg-primary/10 p-2 sm:p-4 grid place-content-center text-center rounded-full">
          <p className="text-lg font-semibold text-primary">{stats.saved}</p>
          <p className="text-xs text-foreground/60 mt-1">{t("Saved")}</p>
        </div>

        <div className="border border-border bg-primary/10 p-2 sm:p-4 grid place-content-center text-center rounded-full">
          <p className="text-lg font-semibold text-primary">{stats.designs}</p>
          <p className="text-xs text-foreground/60 mt-1">{t("Design")}</p>
        </div>
      </div>

      <Card className="shadow-sm py-6">
        <CardContent className="px-6">
          <form
            className="space-y-6"
            onSubmit={handleSubmit(onSubmit)}
            ref={formRef}
          >
            <FormInput
              name="name"
              register={register}
              errors={errors}
              required
              placeholder={tFields("Placeholders.FullName")}
              inputClassName="disabled:bg-primary/30 disabled:opacity-100"
              label={tFields("Labels.FullName")}
              disabled={!isEditMode}
            />

            <FormInput
              name="email"
              register={register}
              errors={errors}
              placeholder={tFields("Placeholders.Email")}
              inputClassName="disabled:bg-primary/30 disabled:opacity-100"
              label={tFields("Labels.Email")}
              disabled={!isEditMode}
            />

            <FormInput
              name="phone"
              register={register}
              errors={errors}
              required
              placeholder={tFields("Placeholders.Phone")}
              inputClassName="disabled:bg-primary/30 disabled:opacity-100"
              label={tFields("Labels.Phone")}
              disabled={!isEditMode}
              prefix={isEditMode ? PHONE_PREFIX_LABEL : undefined}
            />

            <Separator />

            <Controller
              control={control}
              name="photo_url"
              render={({ field }) => {
                const selectedPhoto = field.value as string | File | null;
                const profilePhotoUrl =
                  typeof selectedPhoto === "string"
                    ? selectedPhoto
                    : photoPreview;

                return (
                  <Field>
                    <FieldLabel htmlFor="photo_path">
                      {tFields("Labels.ProfilePhoto")}
                    </FieldLabel>
                    <FieldContent>
                      <div className="flex items-center gap-4">
                        {profilePhotoUrl ? (
                          <div className="w-20 h-20 rounded-full overflow-hidden shadow-sm">
                            <Image
                              src={profilePhotoUrl}
                              height={400}
                              width={400}
                              className="h-full w-full object-cover object-center"
                              alt="Profile Photo"
                              priority
                            />
                          </div>
                        ) : (
                          <div className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center text-xl font-semibold">
                            {name.slice(0, 2).toUpperCase()}
                          </div>
                        )}

                        {isEditMode && (
                          <Button
                            variant="outline"
                            type="button"
                            aria-label="Change Profile Photo"
                            className="cursor-pointer h-12 w-38 border-2 border-primary text-primary hover:text-primary"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Upload />
                            {t("ChangePhoto")}
                          </Button>
                        )}
                      </div>

                      <input
                        id="photo_path"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        ref={fileInputRef}
                        disabled={!isEditMode}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          field.onChange(file);
                          setPhotoPreview(URL.createObjectURL(file));
                          e.target.value = "";
                        }}
                      />
                    </FieldContent>
                  </Field>
                );
              }}
            />

            {isEditMode && (
              <div className="flex items-center gap-4">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  aria-label="Save Profile Changes"
                  className="h-12 text-white cursor-pointer flex-1"
                >
                  {isSubmitting ? <Spinner /> : tActions("SaveChanges")}
                </Button>

                <Button
                  asChild
                  variant="outline"
                  aria-label="Cancel Profile Changes"
                  className="h-12 border-2 border-primary text-foreground cursor-pointer flex-1"
                >
                  <Link href="/account/profile">{tActions("Cancel")}</Link>
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {openOTP && (
        <Dialog open={openOTP} onOpenChange={setOpenOTP}>
          <OTPVerificationDialog
            phone={phone}
            onResubmit={() => {
              setOpenOTP(false);
              formRef.current?.requestSubmit();
            }}
          />
        </Dialog>
      )}
    </>
  );
}

// OTP Verification Dialog Component
function OTPVerificationDialog({
  phone,
  onResubmit,
}: {
  phone: string;
  onResubmit: () => void;
}) {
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
      phone: phone,
    },
  });

  const onSubmit: SubmitHandler<OTPForm> = async (data) => {
    const result = await postOTPPhoneChange({
      ...data,
      phone: toInternationalPhone(data.phone),
    });

    if (result.success) {
      onResubmit();
      return;
    }

    if (result.success === false && result.errors) {
      Object.entries(result.errors).forEach(([field, message]) => {
        toast.error(message);
        setError(field as keyof OTPForm, {
          type: "server",
          message,
        });
      });
      return;
    }

    toast.error(t("InvalidOTP"));
  };

  return (
    <DialogContent className="sm:max-w-sm">
      {phone}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col items-center gap-4"
      >
        <DialogHeader>
          <DialogTitle className="text-center">{t("EnterOTP")}</DialogTitle>
          <DialogDescription className="text-center text-sm">
            {t("OTPDescription")}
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
        <AuthSubmitBtn isLoading={isSubmitting} label={t("VerifyOTP")} />
      </form>
    </DialogContent>
  );
}
