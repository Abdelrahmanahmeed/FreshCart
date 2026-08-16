export default function CheckoutLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-gray-50 px-4 py-16">
      <div className="flex flex-col items-center gap-3">
        <div className="size-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
        <p className="text-sm font-medium text-gray-500">
          Preparing checkout...
        </p>
      </div>
    </div>
  );
}
