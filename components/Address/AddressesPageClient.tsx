"use client";

import PageHeader from "@/components/PageHeader";
import {
  addAddress,
  type Address,
  type AddressPayload,
} from "@/Services/Address/AddAddress";
import { getLoggedUserAddresses } from "@/Services/Address/GetLoggedUserAddresses";
import { removeAddress } from "@/Services/Address/RemoveAddress";
import { updateAddress } from "@/Services/Address/UpdateAddress";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  FiEdit2,
  FiHome,
  FiMapPin,
  FiPackage,
  FiPhone,
  FiPlus,
  FiSettings,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { toast } from "sonner";

const emptyForm: AddressPayload = {
  name: "",
  details: "",
  phone: "",
  city: "",
};

const quickLabels = ["Home", "Work", "Parents", "Other"];

type FormErrors = Partial<Record<keyof AddressPayload, string>>;

function validateForm(form: AddressPayload): FormErrors {
  const errors: FormErrors = {};

  if (!form.name.trim()) errors.name = "Label is required";
  if (!form.city.trim()) errors.city = "City is required";
  if (!form.details.trim()) errors.details = "Address details are required";

  const phone = form.phone.replace(/\D/g, "");
  if (!phone) {
    errors.phone = "Phone is required";
  } else if (!/^(01)[0125][0-9]{8}$/.test(phone)) {
    errors.phone = "Enter a valid Egyptian phone (01xxxxxxxxx)";
  }

  return errors;
}

function inputClass(hasError?: boolean) {
  return `h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-2 focus:ring-[#0aad0a]/15 ${
    hasError
      ? "border-red-300 focus:border-red-400"
      : "border-gray-200 focus:border-[#0aad0a]"
  }`;
}

function AddressesSkeleton() {
  return (
    <>
      <PageHeader
        title="My Account"
        description="Manage your addresses and account settings."
        breadcrumbSteps={[
          { name: "My Account", href: "/profile" },
          { name: "Addresses" },
        ]}
        icon={<FiMapPin className="text-3xl" />}
        gradient="bg-[#0aad0a]"
      />

      <section className="bg-gray-50 py-8 sm:py-10">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <div className="h-48 animate-pulse rounded-2xl bg-white" />
            <div className="space-y-4">
              <div className="flex justify-between">
                <div className="space-y-2">
                  <div className="h-7 w-40 animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
                </div>
                <div className="h-10 w-32 animate-pulse rounded-xl bg-gray-200" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-40 animate-pulse rounded-2xl border border-gray-100 bg-white"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function AddressesPageClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressPayload>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});

  const loadAddresses = useCallback(async () => {
    if (status === "unauthenticated") {
      toast.error("Please sign in to manage addresses");
      router.push("/login");
      return;
    }

    if (status !== "authenticated" || !session?.accessToken) return;

    try {
      setLoading(true);
      const data = await getLoggedUserAddresses(session.accessToken);
      setAddresses(data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load addresses"
      );
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }, [router, session?.accessToken, status]);

  useEffect(() => {
    if (status === "loading") return;
    void loadAddresses();
  }, [status, loadAddresses]);

  function openForm() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setShowForm(true);
  }

  function openEdit(address: Address) {
    setEditingId(address._id);
    setForm({
      name: address.name,
      details: address.details,
      phone: address.phone,
      city: address.city,
    });
    setErrors({});
    setShowForm(true);
    setConfirmDeleteId(null);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.accessToken || saving) return;

    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    const payload = {
      name: form.name.trim(),
      details: form.details.trim(),
      phone: form.phone.replace(/\D/g, ""),
      city: form.city.trim(),
    };

    try {
      setSaving(true);
      const data = editingId
        ? await updateAddress(editingId, payload, session.accessToken)
        : await addAddress(payload, session.accessToken);

      // Some API responses return the updated item only — refresh list if needed
      if (Array.isArray(data) && data.length > 0 && data[0]?._id) {
        setAddresses(data);
      } else {
        const refreshed = await getLoggedUserAddresses(session.accessToken);
        setAddresses(refreshed);
      }
      closeForm();
      toast.success(editingId ? "Address updated" : "Address added successfully");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : editingId
            ? "Failed to update address"
            : "Failed to add address"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!session?.accessToken || deletingId) return;

    const previous = addresses;
    setDeletingId(id);
    setConfirmDeleteId(null);
    setAddresses((current) => current.filter((item) => item._id !== id));

    try {
      const data = await removeAddress(id, session.accessToken);
      setAddresses(data);
      toast.success("Address deleted");
    } catch (error) {
      setAddresses(previous);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete address"
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (status === "loading" || loading) {
    return <AddressesSkeleton />;
  }

  return (
    <>
      <PageHeader
        title="My Account"
        description="Manage your addresses and account settings."
        breadcrumbSteps={[
          { name: "My Account", href: "/profile" },
          { name: "Addresses" },
        ]}
        icon={<FiMapPin className="text-3xl" />}
        gradient="bg-[#0aad0a]"
      />

      <section className="bg-gray-50 py-8 sm:py-10">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <h2 className="mb-3 px-2 text-sm font-bold tracking-wide text-gray-400 uppercase">
                My Account
              </h2>
              <nav className="space-y-1">
                <Link
                  href="/profile/addresses"
                  className="flex items-center gap-2.5 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-[#0aad0a]"
                >
                  <FiMapPin className="size-4" />
                  My Addresses
                </Link>
                <Link
                  href="/profile"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  <FiSettings className="size-4" />
                  Settings
                </Link>
                <Link
                  href="/orders"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  <FiPackage className="size-4" />
                  My Orders
                </Link>
              </nav>
            </aside>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    My Addresses
                  </h1>
                  <p className="mt-1 text-sm text-gray-500">
                    {addresses.length === 0
                      ? "No saved addresses yet"
                      : `${addresses.length} saved address${addresses.length === 1 ? "" : "es"}`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => (showForm ? closeForm() : openForm())}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0aad0a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#099409]"
                >
                  {showForm ? (
                    <>
                      <FiX className="size-4" />
                      Cancel
                    </>
                  ) : (
                    <>
                      <FiPlus className="size-4" />
                      Add Address
                    </>
                  )}
                </button>
              </div>

              {showForm && (
                <form
                  onSubmit={(e) => void handleSave(e)}
                  className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm ring-1 ring-[#0aad0a]/10"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-[#0aad0a]">
                      <FiHome className="size-5" />
                    </span>
                    <div>
                      <h2 className="text-base font-bold text-gray-900">
                        {editingId ? "Edit Address" : "New Address"}
                      </h2>
                      <p className="text-xs text-gray-500">
                        Used for faster checkout delivery
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                      Quick label
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {quickLabels.map((label) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, name: label }));
                            setErrors((prev) => ({ ...prev, name: undefined }));
                          }}
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                            form.name === label
                              ? "bg-[#0aad0a] text-white"
                              : "bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-[#0aad0a]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm">
                      <span className="mb-1.5 block font-medium text-gray-700">
                        Address Label
                      </span>
                      <input
                        value={form.name}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, name: e.target.value }));
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="Home, Work..."
                        className={inputClass(Boolean(errors.name))}
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs font-medium text-red-500">
                          {errors.name}
                        </p>
                      )}
                    </label>

                    <label className="block text-sm">
                      <span className="mb-1.5 block font-medium text-gray-700">
                        City
                      </span>
                      <input
                        value={form.city}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, city: e.target.value }));
                          setErrors((prev) => ({ ...prev, city: undefined }));
                        }}
                        placeholder="Cairo"
                        className={inputClass(Boolean(errors.city))}
                      />
                      {errors.city && (
                        <p className="mt-1 text-xs font-medium text-red-500">
                          {errors.city}
                        </p>
                      )}
                    </label>

                    <label className="block text-sm sm:col-span-2">
                      <span className="mb-1.5 block font-medium text-gray-700">
                        Details
                      </span>
                      <textarea
                        value={form.details}
                        onChange={(e) => {
                          setForm((prev) => ({
                            ...prev,
                            details: e.target.value,
                          }));
                          setErrors((prev) => ({
                            ...prev,
                            details: undefined,
                          }));
                        }}
                        placeholder="Street, building, floor, apartment..."
                        rows={3}
                        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-2 focus:ring-[#0aad0a]/15 ${
                          errors.details
                            ? "border-red-300 focus:border-red-400"
                            : "border-gray-200 focus:border-[#0aad0a]"
                        }`}
                      />
                      {errors.details && (
                        <p className="mt-1 text-xs font-medium text-red-500">
                          {errors.details}
                        </p>
                      )}
                    </label>

                    <label className="block text-sm sm:col-span-2">
                      <span className="mb-1.5 block font-medium text-gray-700">
                        Phone
                      </span>
                      <input
                        value={form.phone}
                        onChange={(e) => {
                          setForm((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }));
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder="01xxxxxxxxx"
                        inputMode="tel"
                        className={inputClass(Boolean(errors.phone))}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs font-medium text-red-500">
                          {errors.phone}
                        </p>
                      )}
                    </label>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-w-36 items-center justify-center gap-2 rounded-xl bg-[#0aad0a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#099409] disabled:opacity-60"
                    >
                      {saving ? (
                        <>
                          <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          Saving...
                        </>
                      ) : (
                        editingId ? "Update Address" : "Save Address"
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={closeForm}
                      className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {addresses.length === 0 && !showForm ? (
                <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
                  <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-emerald-50 text-[#0aad0a]">
                    <FiMapPin className="size-7" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">
                    No addresses yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                    Add your shipping address once, and reuse it every time you
                    checkout.
                  </p>
                  <button
                    type="button"
                    onClick={openForm}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0aad0a] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#099409]"
                  >
                    <FiPlus className="size-4" />
                    Add Your First Address
                  </button>
                </div>
              ) : null}

              {addresses.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {addresses.map((address) => {
                    const isDeleting = deletingId === address._id;
                    const isConfirming = confirmDeleteId === address._id;

                    return (
                      <article
                        key={address._id}
                        className={`relative overflow-hidden rounded-2xl border bg-white p-5 shadow-sm transition ${
                          isConfirming
                            ? "border-red-200 ring-1 ring-red-100"
                            : "border-gray-100 hover:border-emerald-100 hover:shadow-md"
                        }`}
                      >
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-[#0aad0a]">
                              <FiHome className="size-5" />
                            </span>
                            <div>
                              <h3 className="font-bold text-gray-900">
                                {address.name}
                              </h3>
                              <span className="mt-0.5 inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                                {address.city}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(address)}
                              disabled={isDeleting}
                              className="rounded-lg p-2 text-gray-400 transition hover:bg-emerald-50 hover:text-[#0aad0a] disabled:opacity-50"
                              aria-label="Edit address"
                            >
                              <FiEdit2 className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteId(
                                  isConfirming ? null : address._id
                                )
                              }
                              disabled={isDeleting}
                              className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                              aria-label="Delete address"
                            >
                              {isDeleting ? (
                                <span className="block size-4 animate-spin rounded-full border-2 border-red-200 border-t-red-500" />
                              ) : (
                                <FiTrash2 className="size-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <p className="text-sm leading-relaxed text-gray-600">
                          {address.details}
                        </p>

                        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-gray-800">
                          <FiPhone className="size-4 text-[#0aad0a]" />
                          {address.phone}
                        </div>

                        {isConfirming && (
                          <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3">
                            <p className="text-sm font-medium text-red-700">
                              Delete this address?
                            </p>
                            <div className="mt-3 flex gap-2">
                              <button
                                type="button"
                                onClick={() => void handleDelete(address._id)}
                                className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
                              >
                                Yes, delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
