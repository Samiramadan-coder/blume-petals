import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { subscribe } from "@/lib/subscribe";
import { zodResolver } from "@hookform/resolvers/zod";
import { subscribeFormSchema, SubscribeFormValues } from "@/types/subscribe";

// Newsletter form logic, shared by the home page section and the footer.
export function useSubscribeForm() {
  const tCommon = useTranslations("Common");
  const tContact = useTranslations("Contact");

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SubscribeFormValues>({
    resolver: zodResolver(subscribeFormSchema(tContact("Fields.Email.Invalid"))),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    const result = await subscribe(values);

    if (result.success) {
      toast.success(result.message);
      reset();
      return;
    }

    const message = result.errors?.email;

    if (message) {
      setError("email", { type: "server", message });
    }

    toast.error(message ?? tCommon("ErrorHappened"));
  });

  return { register, onSubmit, errors, isSubmitting };
}
