import OrderDetailsClient from "@/components/Orders/OrderDetailsClient";

type OrderDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderDetailsPage({
  params,
}: OrderDetailsPageProps) {
  const { id } = await params;
  return <OrderDetailsClient orderId={id} />;
}
