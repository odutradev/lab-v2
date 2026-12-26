import { z } from "zod";

const dateKeySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida");

export const transactionFormSchema = z
  .object({
    type: z.enum(["income", "expense", "transfer"]),
    amount: z.number({ error: "Informe o valor" }).positive("O valor deve ser maior que zero").max(10000000),
    description: z.string().trim().min(1, "Dê uma descrição").max(120, "Máximo de 120 caracteres"),
    date: dateKeySchema,
    categoryId: z.string().optional(),
    paymentSource: z.string().optional(),
    destinationAccountId: z.string().optional(),
    isPaid: z.boolean(),
    installmentTotal: z.number().int().min(1).max(72, "Máximo de 72 parcelas"),
    isRecurring: z.boolean().optional(),
    notes: z.string().max(500).optional()
  })
  .superRefine((values, context) => {
    if (!values.paymentSource) {
      context.addIssue({
        code: "custom",
        path: ["paymentSource"],
        message: values.type === "transfer" ? "Escolha a conta de origem" : "Escolha a conta ou o cartão"
      });
    }
    if (values.type !== "transfer" && !values.categoryId) {
      context.addIssue({ code: "custom", path: ["categoryId"], message: "Escolha uma categoria" });
    }
    if (values.type !== "transfer") return;
    if (!values.destinationAccountId) {
      context.addIssue({ code: "custom", path: ["destinationAccountId"], message: "Escolha a conta de destino" });
    }
    if (values.destinationAccountId && `account:${values.destinationAccountId}` === values.paymentSource) {
      context.addIssue({
        code: "custom",
        path: ["destinationAccountId"],
        message: "Origem e destino devem ser diferentes"
      });
    }
  });

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;

export const accountFormSchema = z.object({
  name: z.string().trim().min(1, "Dê um nome para a conta").max(60, "Máximo de 60 caracteres"),
  type: z.enum(["checking", "wallet", "savings", "investment"]),
  color: z.string().min(1),
  initialBalance: z.number({ error: "Informe o saldo inicial" }).min(-10000000).max(10000000),
  isIncludedInTotal: z.boolean()
});

export type AccountFormValues = z.infer<typeof accountFormSchema>;

export const creditCardFormSchema = z.object({
  name: z.string().trim().min(1, "Dê um nome para o cartão").max(60, "Máximo de 60 caracteres"),
  color: z.string().min(1),
  limit: z.number({ error: "Informe o limite" }).min(0, "O limite não pode ser negativo").max(10000000),
  closingDay: z.number({ error: "Informe o dia" }).int().min(1, "Dia entre 1 e 31").max(31, "Dia entre 1 e 31"),
  dueDay: z.number({ error: "Informe o dia" }).int().min(1, "Dia entre 1 e 31").max(31, "Dia entre 1 e 31"),
  paymentAccountId: z.string().optional()
});

export type CreditCardFormValues = z.infer<typeof creditCardFormSchema>;

export const payInvoiceFormSchema = z.object({
  accountId: z.string({ error: "Escolha a conta" }).min(1, "Escolha a conta"),
  amount: z.number({ error: "Informe o valor" }).positive("O valor deve ser maior que zero"),
  date: dateKeySchema
});

export type PayInvoiceFormValues = z.infer<typeof payInvoiceFormSchema>;
