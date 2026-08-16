"use client";

import {
  createCashOrder,
  type ShippingAddress,
} from "@/Services/Orders/CreateCashOrder";
import { createCheckoutSession } from "@/Services/Orders/CreateCheckoutSession";
import { getUserCart } from "@/Services/Cart/GetUserCart";
import { addAddress } from "@/Services/Address/AddAddress";
import {
  getLoggedUserAddresses,
  type Address,
} from "@/Services/Address/GetLoggedUserAddresses";
import { replaceGuestCart } from "@/lib/guestCart";
import {
  EXPRESS_SURCHARGE,
  FREE_SHIPPING_THRESHOLD,
  amountToFreeShipping,
  getBaseShippingFee,
  getShippingFee,
} from "@/lib/shipping";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiCreditCard,
  FiLock,
  FiMapPin,
  FiPackage,
  FiPlus,
  FiShield,
  FiTruck,
  FiZap,
} from "react-icons/fi";
import { toast } from "sonner";

type CheckoutItem = {
  productId: string;
  title: string;
  imageCover: string;
  price: number;
  count: number;
};

type PaymentMethod = "cash" | "online";
type DeliveryOption = "standard" | "express";

const ADDRESS_STORAGE_KEY = "freshcart-checkout-address";
const egyptianPhoneRegex = /^01[0125][0-9]{8}$/;

const DELIVERY_COPY = {
  standard: {
    label: "Standard Delivery",
    hint: "Get it in 2–4 days",
  },
  express: {
    label: "Express Delivery",
    hint: "Get it by tomorrow",
  },
} as const;

type AddressForm = {
  fullName: string;
  city: string;
  street: string;
  building: string;
  floor: string;
  apartment: string;
  landmark: string;
  phone: string;
  postalCode: string;
  notes: string;
};

type FieldErrors = Partial<Record<keyof AddressForm, string>>;

const emptyAddress: AddressForm = {
  fullName: "",
  city: "",
  street: "",
  building: "",
  floor: "",
  apartment: "",
  landmark: "",
  phone: "",
  postalCode: "",
  notes: "",
};

function normalizePhone(phone: string) {
  const cleaned = phone.replace(/\D/g, "");
  if (/^1[0125]\d{8}$/.test(cleaned)) return `0${cleaned}`;
  return cleaned;
}

function buildAddressDetails(form: AddressForm) {
  return [
    form.street.trim(),
    `Building ${form.building.trim()}`,
    `Floor ${form.floor.trim()}`,
    `Apt ${form.apartment.trim()}`,
    `Landmark: ${form.landmark.trim()}`,
    form.fullName.trim() ? `Recipient: ${form.fullName.trim()}` : "",
    form.notes.trim() ? `Notes: ${form.notes.trim()}` : "",
  ]
    .filter(Boolean)
    .join(" - ");
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <span className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-500 uppercase">
      {children}
    </span>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs font-medium text-red-500">{message}</p>;
}

function inputClass(hasError?: boolean) {
  return `h-11 w-full rounded-lg border bg-white px-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-2 focus:ring-[#0aad0a]/15 ${
    hasError
      ? "border-red-300 focus:border-red-400"
      : "border-gray-200 focus:border-[#0aad0a]"
  }`;
}

function CheckoutSteps() {
  const steps = [
    { label: "Cart", done: true },
    { label: "Delivery", done: true, current: true },
    { label: "Payment", done: false },
  ];

  return (
    <div className="mb-6 flex items-center justify-center gap-2 sm:gap-3">
      {steps.map((step, index) => (
        <div key={step.label} className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`flex size-7 items-center justify-center rounded-full text-xs font-bold ${
                step.current
                  ? "bg-[#0aad0a] text-white"
                  : step.done
                    ? "bg-emerald-100 text-[#0aad0a]"
                    : "bg-gray-200 text-gray-500"
              }`}
            >
              {step.done && !step.current ? (
                <FiCheck className="size-3.5" />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={`text-xs font-semibold sm:text-sm ${
                step.current
                  ? "text-gray-900"
                  : step.done
                    ? "text-[#0aad0a]"
                    : "text-gray-400"
              }`}
            >
              {step.label}
            </span>
          </div>
          {index < steps.length - 1 ? (
            <div
              className={`h-0.5 w-8 rounded sm:w-14 ${
                step.done ? "bg-emerald-200" : "bg-gray-200"
              }`}
            />
          ) : null}
        </div>
      ))}
    </div>
  );
}

export default function CheckoutPageClient() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [items, setItems] = useState<CheckoutItem[]>([]);
  const [cartId, setCartId] = useState("");
  const [subtotal, setSubtotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [deliveryOption, setDeliveryOption] =
    useState<DeliveryOption>("standard");
  const [saveAddress, setSaveAddress] = useState(true);
  const [showItems, setShowItems] = useState(true);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null
  );
  const [useNewAddress, setUseNewAddress] = useState(false);

  const [form, setForm] = useState<AddressForm>(emptyAddress);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ADDRESS_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<AddressForm>;
      setForm((prev) => ({ ...prev, ...saved }));
    } catch {
      // ignore invalid saved address
    }
  }, []);

  useEffect(() => {
    if (status !== "authenticated" || !session?.accessToken) return;

    let cancelled = false;

    async function loadAddresses() {
      try {
        const list = await getLoggedUserAddresses(session!.accessToken!);
        if (cancelled) return;
        setSavedAddresses(list);
        if (list.length > 0) {
          setSelectedAddressId(list[0]._id);
          setUseNewAddress(false);
        } else {
          setUseNewAddress(true);
        }
      } catch {
        if (!cancelled) setUseNewAddress(true);
      }
    }

    void loadAddresses();
    return () => {
      cancelled = true;
    };
  }, [status, session?.accessToken]);

  function updateField<K extends keyof AddressForm>(
    key: K,
    value: AddressForm[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  const loadCheckoutCart = useCallback(async () => {
    if (status === "unauthenticated") {
      toast.error("Please sign in to checkout");
      router.push("/login");
      return;
    }

    if (status !== "authenticated" || !session?.accessToken) {
      return;
    }

    try {
      setLoading(true);
      const cart = await getUserCart(session.accessToken);
      const id = cart.cartId || cart.data?._id || "";
      const lines: CheckoutItem[] = (cart.data?.products ?? [])
        .filter((item) => item?.product && typeof item.product === "object")
        .map((item) => ({
          productId: item.product._id,
          title: item.product.title,
          imageCover: item.product.imageCover,
          price: item.price,
          count: item.count,
        }));

      setCartId(id);
      setItems(lines);
      setSubtotal(
        cart.data?.totalAfterDiscount ??
          cart.data?.totalCartPrice ??
          lines.reduce((sum, item) => sum + item.price * item.count, 0)
      );

      if (lines.length === 0) {
        toast.error("Your cart is empty");
        router.push("/cart");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load checkout data"
      );
    } finally {
      setLoading(false);
    }
  }, [router, session?.accessToken, status]);

  useEffect(() => {
    if (status === "loading") return;
    void loadCheckoutCart();
  }, [status, loadCheckoutCart]);

  const baseShippingFee = getBaseShippingFee(subtotal);
  const shippingFee = getShippingFee(subtotal, deliveryOption);
  const remainingForFreeShipping = amountToFreeShipping(subtotal);
  const total = useMemo(() => subtotal + shippingFee, [subtotal, shippingFee]);
  const itemsCount = useMemo(
    () => items.reduce((sum, item) => sum + item.count, 0),
    [items]
  );

  function validateForm(): ShippingAddress | null {
    if (!useNewAddress && selectedAddressId) {
      const saved = savedAddresses.find((a) => a._id === selectedAddressId);
      if (!saved) {
        toast.error("Please select a delivery address");
        return null;
      }

      if (!cartId) {
        toast.error("Cart not found. Go back to cart and try again.");
        return null;
      }

      const phone = normalizePhone(saved.phone.trim());
      if (!egyptianPhoneRegex.test(phone)) {
        toast.error("Saved address phone is invalid. Use a new address.");
        return null;
      }

      return {
        city: saved.city.trim(),
        details: saved.details.trim(),
        phone,
        postalCode: "00000",
      };
    }

    const nextErrors: FieldErrors = {};

    if (!form.fullName.trim()) nextErrors.fullName = "Required";
    if (!form.city.trim()) nextErrors.city = "Required";
    if (!form.street.trim()) nextErrors.street = "Required";
    if (!form.building.trim()) nextErrors.building = "Required";
    if (!form.floor.trim()) nextErrors.floor = "Required";
    if (!form.apartment.trim()) nextErrors.apartment = "Required";
    if (!form.landmark.trim()) nextErrors.landmark = "Required";
    if (!form.postalCode.trim()) nextErrors.postalCode = "Required";

    if (!form.phone.trim()) {
      nextErrors.phone = "Required";
    } else if (!egyptianPhoneRegex.test(normalizePhone(form.phone.trim()))) {
      nextErrors.phone = "Use 01xxxxxxxxx";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please complete all delivery details");
      return null;
    }

    if (!cartId) {
      toast.error("Cart not found. Go back to cart and try again.");
      return null;
    }

    return {
      city: form.city.trim(),
      details: buildAddressDetails(form),
      phone: normalizePhone(form.phone.trim()),
      postalCode: form.postalCode.trim(),
    };
  }

  async function handlePlaceOrder(e?: FormEvent) {
    e?.preventDefault();
    if (submitting) return;

    if (status !== "authenticated" || !session?.accessToken) {
      toast.error("Please sign in to place order");
      router.push("/login");
      return;
    }

    const shippingAddress = validateForm();
    if (!shippingAddress) return;

    try {
      setSubmitting(true);

      if (useNewAddress && saveAddress) {
        localStorage.setItem(
          ADDRESS_STORAGE_KEY,
          JSON.stringify({ ...form, notes: "" })
        );

        try {
          const list = await addAddress(
            {
              name: form.fullName.trim(),
              details: buildAddressDetails(form),
              phone: normalizePhone(form.phone.trim()),
              city: form.city.trim(),
            },
            session.accessToken
          );
          setSavedAddresses(list);
        } catch {
          // local save still applied; API save is best-effort
        }
      }

      if (paymentMethod === "online") {
        const result = await createCheckoutSession(
          cartId,
          session.accessToken,
          shippingAddress,
          window.location.origin
        );

        const url = result.session?.url;
        if (!url) {
          throw new Error("Checkout session URL not found");
        }

        toast.success("Redirecting to secure payment...");
        window.location.href = url;
        return;
      }

      const orderResult = await createCashOrder(
        cartId,
        session.accessToken,
        shippingAddress
      );
      replaceGuestCart([]);
      window.dispatchEvent(new Event("cart-updated"));
      toast.success("Order placed successfully");
      const orderId = orderResult.data?._id || orderResult.data?.id || "";
      router.push(
        orderId
          ? `/checkout/success?orderId=${encodeURIComponent(orderId)}`
          : "/checkout/success"
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to place order"
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#f7f7f7] px-4 py-16">
        <div className="flex flex-col items-center gap-3">
          <div className="size-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
          <p className="text-sm font-medium text-gray-500">
            Preparing checkout...
          </p>
        </div>
      </div>
    );
  }

  const placeOrderButton = (
    <button
      type="button"
      onClick={() => void handlePlaceOrder()}
      disabled={submitting || items.length === 0}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0aad0a] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#099409] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {submitting ? (
        "Placing order..."
      ) : (
        <>
          <FiLock className="size-4" />
          Place Order · {total.toLocaleString()} EGP
        </>
      )}
    </button>
  );

  return (
    <section className="bg-[#f7f7f7] pb-28 pt-6 sm:pt-8 lg:pb-10">
      <div className="container mx-auto px-4">
        <CheckoutSteps />

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
              Checkout
            </h1>
            <p className="mt-0.5 text-sm text-gray-500">
              Review delivery & payment details
            </p>
          </div>
          <Link
            href="/cart"
            className="text-sm font-semibold text-[#0aad0a] hover:underline"
          >
            ← Back to cart
          </Link>
        </div>

        <form
          onSubmit={(e) => void handlePlaceOrder(e)}
          className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-5"
        >
          <div className="space-y-4">
            {/* Deliver to */}
            <section className="rounded-xl border border-gray-200 bg-white">
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-full bg-emerald-50 text-[#0aad0a]">
                    <FiMapPin className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Deliver to
                    </h2>
                    <p className="text-xs text-gray-500">
                      Exact address helps the courier find you faster
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3.5 p-4 sm:p-5">
                {savedAddresses.length > 0 ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-800">
                        Saved addresses
                      </p>
                      <Link
                        href="/profile/addresses"
                        className="text-xs font-semibold text-[#0aad0a] hover:underline"
                      >
                        Manage
                      </Link>
                    </div>

                    {savedAddresses.map((address) => {
                      const selected =
                        !useNewAddress && selectedAddressId === address._id;
                      return (
                        <button
                          key={address._id}
                          type="button"
                          onClick={() => {
                            setSelectedAddressId(address._id);
                            setUseNewAddress(false);
                            setErrors({});
                          }}
                          className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition ${
                            selected
                              ? "border-[#0aad0a] bg-emerald-50/60 ring-1 ring-[#0aad0a]/30"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                              selected
                                ? "border-[#0aad0a] bg-[#0aad0a] text-white"
                                : "border-gray-300"
                            }`}
                          >
                            {selected ? <FiCheck className="size-3" /> : null}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-semibold text-gray-900">
                              {address.name}
                            </span>
                            <span className="mt-0.5 block text-xs text-gray-500">
                              {address.city} · {address.phone}
                            </span>
                            <span className="mt-1 block line-clamp-2 text-xs text-gray-600">
                              {address.details}
                            </span>
                          </span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => {
                        setUseNewAddress(true);
                        setSelectedAddressId(null);
                      }}
                      className={`flex w-full items-center gap-2 rounded-lg border border-dashed px-4 py-3 text-sm font-semibold transition ${
                        useNewAddress
                          ? "border-[#0aad0a] bg-emerald-50/50 text-[#0aad0a]"
                          : "border-gray-300 text-gray-600 hover:border-[#0aad0a] hover:text-[#0aad0a]"
                      }`}
                    >
                      <FiPlus className="size-4" />
                      Use a new address
                    </button>
                  </div>
                ) : null}

                {useNewAddress || savedAddresses.length === 0 ? (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <FieldLabel>Full name</FieldLabel>
                        <input
                          type="text"
                          value={form.fullName}
                          onChange={(e) =>
                            updateField("fullName", e.target.value)
                          }
                          placeholder="Recipient name"
                          className={inputClass(!!errors.fullName)}
                          suppressHydrationWarning
                        />
                        <FieldError message={errors.fullName} />
                      </label>

                      <label className="block">
                        <FieldLabel>Phone</FieldLabel>
                        <div className="flex overflow-hidden rounded-lg border border-gray-200 focus-within:border-[#0aad0a] focus-within:ring-2 focus-within:ring-[#0aad0a]/15">
                          <span className="flex items-center border-r border-gray-200 bg-gray-50 px-3 text-sm font-semibold text-gray-600">
                            +20
                          </span>
                          <input
                            type="tel"
                            value={form.phone}
                            onChange={(e) =>
                              updateField(
                                "phone",
                                e.target.value.replace(/\s/g, "")
                              )
                            }
                            placeholder="1xxxxxxxxx"
                            className={`h-11 min-w-0 flex-1 border-0 bg-white px-3 text-sm outline-none ${
                              errors.phone ? "text-red-600" : "text-gray-900"
                            }`}
                            suppressHydrationWarning
                          />
                        </div>
                        <FieldError message={errors.phone} />
                      </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <FieldLabel>City</FieldLabel>
                        <input
                          type="text"
                          value={form.city}
                          onChange={(e) => updateField("city", e.target.value)}
                          placeholder="Cairo, Giza, Alexandria..."
                          className={inputClass(!!errors.city)}
                          suppressHydrationWarning
                        />
                        <FieldError message={errors.city} />
                      </label>

                      <label className="block">
                        <FieldLabel>Postal code</FieldLabel>
                        <input
                          type="text"
                          value={form.postalCode}
                          onChange={(e) =>
                            updateField("postalCode", e.target.value)
                          }
                          placeholder="11511"
                          className={inputClass(!!errors.postalCode)}
                          suppressHydrationWarning
                        />
                        <FieldError message={errors.postalCode} />
                      </label>
                    </div>

                    <label className="block">
                      <FieldLabel>Street / Area</FieldLabel>
                      <input
                        type="text"
                        value={form.street}
                        onChange={(e) => updateField("street", e.target.value)}
                        placeholder="Street name, area"
                        className={inputClass(!!errors.street)}
                        suppressHydrationWarning
                      />
                      <FieldError message={errors.street} />
                    </label>

                    <div className="grid grid-cols-3 gap-3">
                      <label className="block">
                        <FieldLabel>Building</FieldLabel>
                        <input
                          type="text"
                          value={form.building}
                          onChange={(e) =>
                            updateField("building", e.target.value)
                          }
                          placeholder="12"
                          className={inputClass(!!errors.building)}
                          suppressHydrationWarning
                        />
                        <FieldError message={errors.building} />
                      </label>
                      <label className="block">
                        <FieldLabel>Floor</FieldLabel>
                        <input
                          type="text"
                          value={form.floor}
                          onChange={(e) => updateField("floor", e.target.value)}
                          placeholder="3"
                          className={inputClass(!!errors.floor)}
                          suppressHydrationWarning
                        />
                        <FieldError message={errors.floor} />
                      </label>
                      <label className="block">
                        <FieldLabel>Apt</FieldLabel>
                        <input
                          type="text"
                          value={form.apartment}
                          onChange={(e) =>
                            updateField("apartment", e.target.value)
                          }
                          placeholder="8"
                          className={inputClass(!!errors.apartment)}
                          suppressHydrationWarning
                        />
                        <FieldError message={errors.apartment} />
                      </label>
                    </div>

                    <label className="block">
                      <FieldLabel>Landmark</FieldLabel>
                      <input
                        type="text"
                        value={form.landmark}
                        onChange={(e) =>
                          updateField("landmark", e.target.value)
                        }
                        placeholder="Near pharmacy / opposite mosque"
                        className={inputClass(!!errors.landmark)}
                        suppressHydrationWarning
                      />
                      <FieldError message={errors.landmark} />
                    </label>

                    <label className="block">
                      <FieldLabel>Delivery notes (optional)</FieldLabel>
                      <input
                        type="text"
                        value={form.notes}
                        onChange={(e) => updateField("notes", e.target.value)}
                        placeholder="Call on arrival, leave with doorman..."
                        className={inputClass(false)}
                        suppressHydrationWarning
                      />
                    </label>

                    <label className="flex cursor-pointer items-center gap-2.5 pt-1">
                      <input
                        type="checkbox"
                        checked={saveAddress}
                        onChange={(e) => setSaveAddress(e.target.checked)}
                        className="size-4 rounded border-gray-300 text-[#0aad0a] focus:ring-[#0aad0a]"
                      />
                      <span className="text-sm text-gray-700">
                        Save this address for next orders
                      </span>
                    </label>
                  </>
                ) : null}
              </div>
            </section>

            {/* Delivery options */}
            <section className="rounded-xl border border-gray-200 bg-white">
              <div className="flex items-center gap-2.5 border-b border-gray-100 px-4 py-3.5 sm:px-5">
                <span className="flex size-8 items-center justify-center rounded-full bg-emerald-50 text-[#0aad0a]">
                  <FiTruck className="size-4" />
                </span>
                <h2 className="text-base font-bold text-gray-900">
                  Delivery options
                </h2>
              </div>

              <div className="space-y-2.5 p-4 sm:p-5">
                {remainingForFreeShipping > 0 ? (
                  <div className="rounded-lg border border-amber-100 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
                    Add{" "}
                    <span className="font-bold">
                      {remainingForFreeShipping.toLocaleString()} EGP
                    </span>{" "}
                    more to unlock free shipping (orders {FREE_SHIPPING_THRESHOLD}+
                    EGP).
                  </div>
                ) : (
                  <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
                    You unlocked free standard shipping on orders over{" "}
                    {FREE_SHIPPING_THRESHOLD} EGP.
                  </div>
                )}

                {(Object.keys(DELIVERY_COPY) as DeliveryOption[]).map((key) => {
                  const option = DELIVERY_COPY[key];
                  const fee = getShippingFee(subtotal, key);
                  const selected = deliveryOption === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDeliveryOption(key)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3.5 text-left transition ${
                        selected
                          ? "border-[#0aad0a] bg-emerald-50/60 ring-1 ring-[#0aad0a]/30"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <span className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            selected
                              ? "border-[#0aad0a] bg-[#0aad0a] text-white"
                              : "border-gray-300"
                          }`}
                        >
                          {selected ? <FiCheck className="size-3" /> : null}
                        </span>
                        <span>
                          <span className="flex items-center gap-2 font-semibold text-gray-900">
                            {key === "express" ? (
                              <FiZap className="size-3.5 text-amber-500" />
                            ) : (
                              <FiPackage className="size-3.5 text-gray-400" />
                            )}
                            {option.label}
                          </span>
                          <span className="mt-0.5 block text-xs text-gray-500">
                            {option.hint}
                            {key === "express"
                              ? ` · +${EXPRESS_SURCHARGE} EGP express fee`
                              : ""}
                          </span>
                        </span>
                      </span>
                      <span
                        className={`shrink-0 text-sm font-bold ${
                          fee === 0 ? "text-[#0aad0a]" : "text-gray-900"
                        }`}
                      >
                        {fee === 0 ? "FREE" : `${fee.toLocaleString()} EGP`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Payment */}
            <section className="rounded-xl border border-gray-200 bg-white">
              <div className="flex items-center gap-2.5 border-b border-gray-100 px-4 py-3.5 sm:px-5">
                <span className="flex size-8 items-center justify-center rounded-full bg-emerald-50 text-[#0aad0a]">
                  <FiCreditCard className="size-4" />
                </span>
                <h2 className="text-base font-bold text-gray-900">
                  Payment method
                </h2>
              </div>

              <div className="space-y-2.5 p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cash")}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3.5 text-left transition ${
                    paymentMethod === "cash"
                      ? "border-[#0aad0a] bg-emerald-50/60 ring-1 ring-[#0aad0a]/30"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex size-5 items-center justify-center rounded-full border-2 ${
                        paymentMethod === "cash"
                          ? "border-[#0aad0a] bg-[#0aad0a] text-white"
                          : "border-gray-300"
                      }`}
                    >
                      {paymentMethod === "cash" ? (
                        <FiCheck className="size-3" />
                      ) : null}
                    </span>
                    <span>
                      <span className="block font-semibold text-gray-900">
                        Cash on Delivery
                      </span>
                      <span className="text-xs text-gray-500">
                        Pay when your order arrives
                      </span>
                    </span>
                  </span>
                  <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-700 uppercase">
                    Popular
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("online")}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3.5 text-left transition ${
                    paymentMethod === "online"
                      ? "border-[#0aad0a] bg-emerald-50/60 ring-1 ring-[#0aad0a]/30"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex size-5 items-center justify-center rounded-full border-2 ${
                        paymentMethod === "online"
                          ? "border-[#0aad0a] bg-[#0aad0a] text-white"
                          : "border-gray-300"
                      }`}
                    >
                      {paymentMethod === "online" ? (
                        <FiCheck className="size-3" />
                      ) : null}
                    </span>
                    <span>
                      <span className="block font-semibold text-gray-900">
                        Credit / Debit Card
                      </span>
                      <span className="text-xs text-gray-500">
                        Visa, Mastercard via Stripe
                      </span>
                    </span>
                  </span>
                  <FiCreditCard className="size-5 text-gray-400" />
                </button>

                <div className="flex items-start gap-2 rounded-lg bg-gray-50 px-3 py-2.5 text-xs text-gray-600">
                  <FiShield className="mt-0.5 size-3.5 shrink-0 text-[#0aad0a]" />
                  Your payment details are encrypted and never stored on
                  FreshCart.
                </div>
              </div>
            </section>
          </div>

          {/* Summary */}
          <aside className="h-fit lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <div className="bg-[#0aad0a] px-5 py-4 text-white">
                <div className="flex items-center gap-2">
                  <FiLock className="size-4" />
                  <h2 className="text-base font-bold">Order Summary</h2>
                </div>
                <p className="mt-1 text-sm text-white/85">
                  {itemsCount} item{itemsCount === 1 ? "" : "s"}
                </p>
              </div>

              <div className="border-b border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowItems((v) => !v)}
                  className="flex w-full items-center justify-between px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  <span>Items in order</span>
                  {showItems ? (
                    <FiChevronUp className="size-4" />
                  ) : (
                    <FiChevronDown className="size-4" />
                  )}
                </button>

                {showItems ? (
                  <div className="max-h-52 space-y-3 overflow-y-auto px-5 pb-4">
                    {items.map((item) => (
                      <div key={item.productId} className="flex gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-md border border-gray-100 bg-gray-50">
                          <Image
                            src={item.imageCover}
                            alt={item.title}
                            fill
                            sizes="48px"
                            className="object-contain p-1"
                          />
                          <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-gray-900 text-[10px] font-bold text-white">
                            {item.count}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-xs font-medium text-gray-800">
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs font-bold text-gray-900">
                            {(item.count * item.price).toLocaleString()} EGP
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="space-y-4 p-5">
                {baseShippingFee === 0 && deliveryOption === "standard" ? (
                  <div className="flex items-start gap-3 rounded-lg bg-emerald-50 px-3.5 py-3">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#0aad0a]">
                      <FiTruck className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0aad0a]">
                        Free shipping
                      </p>
                      <p className="text-xs text-emerald-700/80">
                        Order is over {FREE_SHIPPING_THRESHOLD} EGP
                      </p>
                    </div>
                  </div>
                ) : deliveryOption === "express" ? (
                  <div className="flex items-start gap-3 rounded-lg bg-amber-50 px-3.5 py-3">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                      <FiZap className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-amber-700">
                        Express delivery
                      </p>
                      <p className="text-xs text-amber-700/80">
                        Shipping total: {shippingFee.toLocaleString()} EGP
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3 rounded-lg bg-sky-50 px-3.5 py-3">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-600">
                      <FiTruck className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-sky-700">
                        Shipping {baseShippingFee.toLocaleString()} EGP
                      </p>
                      <p className="text-xs text-sky-700/80">
                        Free shipping on orders {FREE_SHIPPING_THRESHOLD}+ EGP
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-900">
                      {subtotal.toLocaleString()} EGP
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span
                      className={`font-bold ${
                        shippingFee === 0 ? "text-[#0aad0a]" : "text-gray-900"
                      }`}
                    >
                      {shippingFee === 0
                        ? "FREE"
                        : `${shippingFee.toLocaleString()} EGP`}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-gray-100 pt-3">
                    <span className="font-bold text-gray-900">Total</span>
                    <span className="text-xl font-bold text-gray-900">
                      {total.toLocaleString()} EGP
                    </span>
                  </div>
                </div>

                <div className="hidden lg:block">{placeOrderButton}</div>

                <p className="text-center text-[11px] leading-relaxed text-gray-400">
                  By placing your order, you agree to FreshCart&apos;s terms &
                  return policy.
                </p>
              </div>
            </div>
          </aside>
        </form>
      </div>

      {/* Noon-style mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white p-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] lg:hidden">
        <div className="mb-2 flex items-center justify-between px-1 text-sm">
          <span className="text-gray-500">Total</span>
          <span className="font-bold text-gray-900">
            {total.toLocaleString()} EGP
          </span>
        </div>
        {placeOrderButton}
      </div>
    </section>
  );
}
