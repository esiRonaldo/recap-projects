"use client";

import { useForm } from "react-hook-form";
import { submitBid } from "@/lib/auction-actions";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FormValues = {
  amount: string;
};

type BidFormProps = {
  auctionId: string;
  minimumInCents: number;
};

export function BidForm({ auctionId, minimumInCents }: BidFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<FormValues>();

  async function onSubmit(values: FormValues) {
    const result = await submitBid(
      auctionId,
      Math.round(Number(values.amount) * 100),
    );
    console.log('result')
    console.log(result)
    if (result.ok) {
      reset();
      return;
    }
    setError("root.server", { message: result.error });
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-6 flex flex-col gap-2"
    >
      <Label htmlFor="amount">Your bid in euros</Label>
      <div className="flex gap-2">
        <Input
          id="amount"
          type="number"
          step="0.01"
          inputMode="decimal"
          aria-invalid={errors.amount ? true : undefined}
          {...register("amount", {
            required: "Please enter your bid.",
            pattern: {
              value: /^\d+(\.\d{1,2})?$/,
              message: "Enter an amount like 19.99.",
            },
            validate: (value) =>
              Math.round(Number(value) * 100) >= minimumInCents ||
              `Your bid must be at least ${formatPrice(minimumInCents)}.`,
          })}
        />
        <Button type="submit">Place bid</Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Minimum bid: {formatPrice(minimumInCents)}
      </p>
      {errors.amount && (
        <p className="text-sm text-destructive">{errors.amount.message}</p>
      )}
      {errors.root?.server && (
        <p className="text-sm text-destructive">{errors.root.server.message}</p>
      )}
    </form>
  );
}
