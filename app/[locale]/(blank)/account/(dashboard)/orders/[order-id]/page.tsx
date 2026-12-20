import OrderCard from "@/components/account/orders/order-card";
import VerifyOrder from "@/components/account/orders/verify-order";
import { http, HttpError } from "@/lib/http";
import { OrderItem } from "@/types/account";
import { notFound } from "next/navigation";

type params = {
  ["order-id"]?: string;
};

type searchParams = {
  payment: string;
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<params>;
  searchParams: Promise<searchParams>;
}) {
  const { "order-id": orderId } = await params;
  const { payment } = await searchParams;

  const { data, ok } = await http
    .get<{
      data: {
        order: OrderItem;
      };
    }>(`/api/v1/orders/${orderId}`)
    .catch((error: unknown) => {
      // An unknown order id is a 404, not a server error.
      if (error instanceof HttpError && error.status === 404) notFound();
      throw error;
    });

  if (!ok) {
    throw new Error("Failed to fetch order");
  }

  return (
    <>
      <VerifyOrder payment={payment} orderId={orderId} />
      <OrderCard order={data.data.order} defaultOpen={true} />
    </>
  );
}
