"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { MapPin, Plus } from "lucide-react";
import { userApi } from "@/lib/api";
import { fullAddress } from "@/lib/customer-utils";
import { Combobox } from "@/components/ui/combobox";
import { Reveal, StaggerGroup, RevealItem } from "@/components/motion/reveal";
import { Button, EmptyState, PageHeader } from "@/components/ui";

const emptyForm = {
  format: "NEW" as "NEW" | "OLD",
  fullName: "",
  phone: "",
  province: "",
  district: "",
  ward: "",
  provinceId: undefined as number | undefined,
  wardCode: undefined as string | undefined,
  street: "",
  type: "HOME" as "HOME" | "OFFICE",
  isDefault: false,
};

export default function AddressesPage() {
  const t = useTranslations("account");
  const tCommon = useTranslations("common");
  const [addresses, setAddresses] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [provinces, setProvinces] = useState<any[]>([]);
  const [wards, setWards] = useState<any[]>([]);

  const load = () => userApi.getAddresses().then(({ data }) => setAddresses(data.data ?? []));

  useEffect(() => {
    load();
    userApi.getProvinces().then((res) => setProvinces(res.data?.data || []));
  }, []);

  useEffect(() => {
    if (form.format === "NEW" && form.provinceId) {
      userApi.getWardsByProvince(form.provinceId).then((res) => setWards(res.data?.data || []));
    } else {
      setWards([]);
    }
  }, [form.provinceId, form.format]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const payload = { ...form };
      if (payload.format === "NEW") {
        payload.district = "";
      } else {
        payload.provinceId = undefined;
        payload.wardCode = undefined;
      }

      if (editing) await userApi.updateAddress(editing.id, payload);
      else await userApi.addAddress(payload);

      toast.success(editing ? t("addressUpdateSuccess") : t("addressSaveSuccess"));
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.error || t("addressSaveError"));
    }
  };

  const provinceOptions = provinces.map((p) => ({ id: p.id, label: p.name }));
  const wardOptions = wards.map((w) => ({
    id: w.code,
    label: w.name,
    subLabel: w.districtName,
  }));

  return (
    <div>
      <PageHeader
        compact
        overline={t("addressesOverline")}
        title={t("addressesTitle")}
        action={
          <Button
            type="button"
            onClick={() => {
              setEditing(null);
              setForm(emptyForm);
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t("addressAdd")}
          </Button>
        }
      />

      <div className="mt-6 space-y-3">
        {addresses.length === 0 && !open && (
          <Reveal direction="up">
            <EmptyState
              icon={<MapPin className="h-6 w-6" aria-hidden="true" />}
              title={t("addressesEmpty")}
            />
          </Reveal>
        )}

        <StaggerGroup className="space-y-3">
          {addresses.map((address) => (
            <RevealItem key={address.id}>
              <div className="card card-hover p-5 md:p-6">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <p className="font-display text-xl font-medium text-fg">
                        {address.fullName}
                      </p>
                      {address.type === "OFFICE" && (
                        <span className="rounded-[2px] border border-line bg-elevated px-2.5 py-0.5 font-mono text-[11px] font-medium text-fg-secondary">
                          {t("typeOffice")}
                        </span>
                      )}
                      {address.type === "HOME" && (
                        <span className="rounded-[2px] border border-bronze/35 bg-bronze/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-bronze">
                          {t("typeHome")}
                        </span>
                      )}
                      {address.isDefault && (
                        <span className="rounded-[2px] bg-cta px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cta-fg">
                          {t("default")}
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-sm tabular-nums text-fg-muted">
                      {address.phone}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-fg-secondary">
                      {fullAddress(address)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditing(address);
                        setForm({
                          format: address.format || "OLD",
                          fullName: address.fullName,
                          phone: address.phone,
                          province: address.province,
                          district: address.district || "",
                          ward: address.ward,
                          provinceId: address.provinceId,
                          wardCode: address.wardCode,
                          street: address.street,
                          type: address.type || "HOME",
                          isDefault: address.isDefault,
                        });
                        setOpen(true);
                      }}
                    >
                      {t("edit")}
                    </Button>
                    {!address.isDefault && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="border border-bronze/35 text-bronze hover:bg-bronze/10 hover:text-fg"
                        onClick={async () => {
                          await userApi.updateAddress(address.id, { isDefault: true });
                          toast.success(t("addressDefaultSet"));
                          load();
                        }}
                      >
                        {t("setDefault")}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="border border-error/30 text-error hover:bg-error-light hover:text-error"
                      onClick={async () => {
                        await userApi.deleteAddress(address.id);
                        toast.success(t("addressDeleted"));
                        load();
                      }}
                    >
                      {t("delete")}
                    </Button>
                  </div>
                </div>
              </div>
            </RevealItem>
          ))}
        </StaggerGroup>
      </div>

      {open && (
        <Reveal direction="up" className="mt-6">
          <div className="card overflow-visible p-6 md:p-7">
            <form onSubmit={submit}>
              <h2 className="font-display text-2xl font-medium text-fg">
                {editing ? t("addressEdit") : t("addressAdd")}
              </h2>

              <div className="mb-6 mt-5 flex flex-wrap gap-6 border-b border-line pb-5">
                <label className="flex min-h-[44px] cursor-pointer select-none items-center gap-2 text-sm text-fg-secondary">
                  <input
                    type="radio"
                    name="format"
                    checked={form.format === "OLD"}
                    onChange={() => setForm({ ...form, format: "OLD" })}
                    className="h-4 w-4 accent-bronze"
                  />
                  {t("formatOld")}
                </label>
                <label className="flex min-h-[44px] cursor-pointer select-none items-center gap-2 text-sm text-fg-secondary">
                  <input
                    type="radio"
                    name="format"
                    checked={form.format === "NEW"}
                    onChange={() => setForm({ ...form, format: "NEW" })}
                    className="h-4 w-4 accent-bronze"
                  />
                  {t("formatNew")}
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  required
                  placeholder={t("addressFullName")}
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="input"
                />
                <input
                  required
                  placeholder={t("addressPhone")}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input"
                />

                {form.format === "OLD" ? (
                  <>
                    <input
                      required
                      placeholder={t("addressProvince")}
                      value={form.province}
                      onChange={(e) => setForm({ ...form, province: e.target.value })}
                      className="input"
                    />
                    <input
                      required
                      placeholder={t("addressDistrict")}
                      value={form.district}
                      onChange={(e) => setForm({ ...form, district: e.target.value })}
                      className="input"
                    />
                    <input
                      required
                      placeholder={t("addressWard")}
                      value={form.ward}
                      onChange={(e) => setForm({ ...form, ward: e.target.value })}
                      className="input md:col-span-2"
                    />
                  </>
                ) : (
                  <>
                    <div className="relative">
                      <Combobox
                        placeholder={t("selectProvince")}
                        items={provinceOptions}
                        value={form.provinceId}
                        onChange={(item) =>
                          setForm({
                            ...form,
                            provinceId: item.id,
                            province: item.label,
                            wardCode: undefined,
                            ward: "",
                          })
                        }
                      />
                    </div>
                    <div className="relative">
                      <Combobox
                        placeholder={t("selectWard")}
                        items={wardOptions}
                        value={form.wardCode}
                        disabled={!form.provinceId}
                        onChange={(item) =>
                          setForm({ ...form, wardCode: item.id, ward: item.label })
                        }
                      />
                    </div>
                  </>
                )}

                <input
                  required
                  placeholder={t("addressStreet")}
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  className="input md:col-span-2"
                />
              </div>

              <div className="mt-6 flex flex-wrap gap-6">
                <label className="flex min-h-[44px] cursor-pointer select-none items-center gap-2 text-sm text-fg-secondary">
                  <input
                    type="radio"
                    name="type"
                    checked={form.type === "HOME"}
                    onChange={() => setForm({ ...form, type: "HOME" })}
                    className="h-4 w-4 accent-bronze"
                  />
                  {t("typeHome")}
                </label>
                <label className="flex min-h-[44px] cursor-pointer select-none items-center gap-2 text-sm text-fg-secondary">
                  <input
                    type="radio"
                    name="type"
                    checked={form.type === "OFFICE"}
                    onChange={() => setForm({ ...form, type: "OFFICE" })}
                    className="h-4 w-4 accent-bronze"
                  />
                  {t("typeOffice")}
                </label>
              </div>

              <label className="mt-2 flex min-h-[44px] cursor-pointer select-none items-center gap-2 text-sm text-fg-secondary">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(event) =>
                    setForm({ ...form, isDefault: event.target.checked })
                  }
                  className="h-4 w-4 accent-bronze"
                />
                {t("addressSetDefault")}
              </label>

              <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
                <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                  {tCommon("cancel")}
                </Button>
                <Button type="submit">{t("addressSave")}</Button>
              </div>
            </form>
          </div>
        </Reveal>
      )}
    </div>
  );
}
