import z from "zod";

export const subscribeFormSchema = (invalidEmailMessage: string) =>
  z.object({
    email: z.email(invalidEmailMessage),
  });

export type SubscribeFormValues = z.infer<
  ReturnType<typeof subscribeFormSchema>
>;
