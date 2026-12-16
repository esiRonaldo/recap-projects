"use client";

import { useForm } from "react-hook-form";
import { listItem } from "@/lib/auction-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type FormValues = {
  title: string;
  description: string;
  startingPrice: string;
  endsAt: string;
};

function isInTheFuture(value: string) {
  return (
    value === "" ||
    new Date(value).getTime() > Date.now() ||
    "The end must be in the future."
  );
}

export function NewAuctionForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>();

  async function onSubmit(values: FormValues) {
    const result = await listItem({
      title: values.title,
      description: values.description,
      startingPriceInCents: Math.round(Number(values.startingPrice) * 100),
      endsAt: values.endsAt ? new Date(values.endsAt).toISOString() : undefined,
    });
    setError("root.server", { message: result.error });
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-6 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          aria-invalid={errors.title ? true : undefined}
          {...register("title", {
            required: "Please enter a title.",
            maxLength: {
              value: 120,
              message: "The title can have at most 120 characters.",
            },
          })}
        />
        {errors.title && (
          <p role="alert" className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={5}
          aria-invalid={errors.description ? true : undefined}
          {...register("description", {
            required: "Please enter a description.",
            maxLength: {
              value: 2000,
              message: "The description can have at most 2000 characters.",
            },
          })}
        />
        {errors.description && (
          <p role="alert" className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="startingPrice">Starting price in euros</Label>
        <Input
          id="startingPrice"
          type="number"
          step="0.01"
          inputMode="decimal"
          aria-invalid={errors.startingPrice ? true : undefined}
          {...register("startingPrice", {
            required: "Please enter a starting price.",
            pattern: {
              value: /^\d+(\.\d{1,2})?$/,
              message: "Enter a price like 19.99.",
            },
            validate: (value) =>
              Number(value) >= 0.01 ||
              "The starting price must be at least €0.01.",
          })}
        />
        {errors.startingPrice && (
          <p role="alert" className="text-sm text-destructive">
            {errors.startingPrice.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="endsAt">End (optional)</Label>
        <Input
          id="endsAt"
          type="datetime-local"
          aria-invalid={errors.endsAt ? true : undefined}
          {...register("endsAt", {
            validate: isInTheFuture,
          })}
        />
        <p className="text-sm text-muted-foreground">
          Leave it empty and the auction runs for three days.
        </p>
        {errors.endsAt && (
          <p role="alert" className="text-sm text-destructive">{errors.endsAt.message}</p>
        )}
      </div>

      {errors.root?.server && (
        <p role="alert" className="text-sm text-destructive">{errors.root.server.message}</p>
      )}
      <Button type="submit">List item</Button>
    </form>
  );
}
