"use client";

import { useForm } from "react-hook-form";
import { editAuction, withdrawAuction } from "@/lib/auction-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ManageAuctionProps = {
  auctionId: string;
  title: string;
  description: string;
};

type FormValues = {
  title: string;
  description: string;
};

export function ManageAuction({
  auctionId,
  title,
  description,
}: ManageAuctionProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { title, description } });

  async function onSubmit(values: FormValues) {
    const result = await editAuction(auctionId, values);
    if (!result.ok) {
      setError("root.server", { message: result.error });
    }
  }

  async function handleWithdraw() {
    if (!window.confirm("Withdraw this auction? This cannot be undone.")) {
      return;
    }
    const result = await withdrawAuction(auctionId);
    setError("root.server", { message: result.error });
  }

  return (
    <section className="mt-6 flex flex-col gap-4 rounded-lg border p-4">
      <h2 className="text-lg font-semibold">Manage your listing</h2>
      <p className="text-sm text-muted-foreground">
        You can change or withdraw this auction until the first bid arrives.
      </p>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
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

        {errors.root?.server && (
          <p role="alert" className="text-sm text-destructive">
            {errors.root.server.message}
          </p>
        )}

        <div className="flex gap-2">
          <Button type="submit">Save changes</Button>
          <Button type="button" variant="destructive" onClick={handleWithdraw}>
            Withdraw auction
          </Button>
        </div>
      </form>
    </section>
  );
}
