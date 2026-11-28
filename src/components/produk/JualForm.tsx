"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import Field from "@/components/ui/Field";
import { DAFTAR_KATEGORI, DAFTAR_KONDISI, EKSTENSI_FOTO, MAKS_UKURAN_FOTO } from "@/lib/constants";
import { keNomorLokal } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { pesanSupabase } from "@/lib/supabase/error-message";
import { normalisasiWhatsapp } from "@/lib/validators";
import { hapusFoto, uploadFoto } from "@/services/storage.service";
import { tambahProduk } from "@/services/produk.service";

type Errors = Partial<Record<"foto" | "nama" | "harga" | "kategori" | "kondisi" | "deskripsi" | "alamat" | "whatsapp", string>>;

interface Props {
  userId: string;
  namaPenjual: string;
  whatsappAwal: string;
}

export default function JualForm({ userId, namaPenjual, whatsappAwal }: Props) {
  const router = useRouter();
  const [foto, setFoto] = useState<File | null>(null);
  const [pratinjau, setPratinjau] = useState<string | null>(null);
  const [f, setF] = useState({
    nama: "",
    harga: "",
    kategori: "",
    kondisi: "",
    deskripsi: "",
    alamat: "",
    whatsapp: keNomorLokal(whatsappAwal),
  });
  const [koordinat, setKoordinat] = useState<{ lat: number; lng: number } | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [galat, setGalat] = useState("");
  const [loading, setLoading] = useState(false);
  const [infoLokasi, setInfoLokasi] = useState("");

  const ubah =
    (k: keyof typeof f) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setF((v) => ({ ...v, [k]: e.target.value }));

  function pilihFoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (pratinjau) URL.revokeObjectURL(pratinjau);
    setFoto(file);
    setPratinjau(file ? URL.createObjectURL(file) : null);
  }

  function gunakanLokasi() {
    if (!navigator.geolocation) {
      setInfoLokasi("Peramban tidak mendukung lokasi.");
      return;
    }
    setInfoLokasi("Mencari lokasi...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setKoordinat({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setInfoLokasi("Lokasi tersimpan.");
      },
      () => setInfoLokasi("Tidak bisa mengambil lokasi. Alamat tetap bisa diisi manual.")
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    const err: Errors = {};
    const harga = Number(f.harga.replace(/\D/g, ""));
    const wa = normalisasiWhatsapp(f.whatsapp.trim());

    if (!foto) err.foto = "Foto barang wajib diunggah";
    else {
      const ext = (foto.name.split(".").pop() ?? "").toLowerCase();
      const tipeValid = ["image/jpeg", "image/png", "image/webp"].includes(foto.type);
      if (!EKSTENSI_FOTO.includes(ext) || (foto.type && !tipeValid)) err.foto = "Gunakan foto JPG, PNG, atau WebP";
      else if (foto.size > MAKS_UKURAN_FOTO) err.foto = "Ukuran foto maksimal 5 MB";
    }
    if (f.nama.trim().length < 3) err.nama = "Nama barang minimal 3 karakter";
    if (!harga || harga <= 0) err.harga = "Masukkan harga yang valid";
    if (!DAFTAR_KATEGORI.includes(f.kategori)) err.kategori = "Pilih kategori";
    if (!DAFTAR_KONDISI.includes(f.kondisi)) err.kondisi = "Pilih kondisi barang";
    if (f.deskripsi.trim().length < 10) err.deskripsi = "Deskripsi minimal 10 karakter";
    if (!f.alamat.trim()) err.alamat = "Alamat atau lokasi COD wajib diisi";
    if (!wa) err.whatsapp = "Nomor WhatsApp tidak valid. Contoh: 081234567890";

    setErrors(err);
    setGalat("");
    if (Object.keys(err).length || !foto || !wa) return;

    setLoading(true);
    const supabase = createClient();
    let remotePath: string | null = null;
    try {
      remotePath = await uploadFoto(supabase, userId, foto);
      const baru = await tambahProduk(
        supabase,
        userId,
        {
          nama: f.nama.trim(),
          harga,
          kategori: f.kategori,
          kondisi: f.kondisi,
          deskripsi: f.deskripsi.trim(),
          penjual: namaPenjual,
          alamat: f.alamat.trim(),
          nomorWa: wa,
          latitude: koordinat?.lat ?? null,
          longitude: koordinat?.lng ?? null,
        },
        remotePath
      );
      router.push(`/produk/${baru.id}`);
      router.refresh();
    } catch (e) {
      // Jika insert gagal, buang foto yang sudah terunggah
      if (remotePath) await hapusFoto(supabase, userId, remotePath).catch(() => {});
      setGalat(pesanSupabase(e, "Gagal menyimpan barang. Silakan coba lagi."));
      setLoading(false);
    }
  }

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      {galat && <div className="alert alert-error">{galat}</div>}

      <Field id="foto" label="Foto barang" error={errors.foto}>
        <div className="upload">
          {pratinjau ? (
            <Image src={pratinjau} alt="Pratinjau foto barang" width={640} height={480} unoptimized />
          ) : (
            <span className="upload-hint">
              <strong>Pilih foto barang</strong>
              JPG, PNG, atau WebP, maksimal 5 MB
            </span>
          )}
          <input id="foto" type="file" accept="image/jpeg,image/png,image/webp" onChange={pilihFoto} />
        </div>
      </Field>

      <Field id="nama" label="Nama barang" error={errors.nama}>
        <input id="nama" className="input" value={f.nama} onChange={ubah("nama")} />
      </Field>

      <div className="row-2">
        <Field id="harga" label="Harga (Rp)" error={errors.harga}>
          <input id="harga" inputMode="numeric" className="input" placeholder="50000" value={f.harga} onChange={ubah("harga")} />
        </Field>
        <Field id="kategori" label="Kategori" error={errors.kategori}>
          <select id="kategori" className="select" value={f.kategori} onChange={ubah("kategori")}>
            <option value="">Pilih kategori</option>
            {DAFTAR_KATEGORI.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="kondisi" label="Kondisi" error={errors.kondisi}>
        <select id="kondisi" className="select" value={f.kondisi} onChange={ubah("kondisi")}>
          <option value="">Pilih kondisi</option>
          {DAFTAR_KONDISI.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </Field>

      <Field id="deskripsi" label="Deskripsi" error={errors.deskripsi}>
        <textarea id="deskripsi" className="textarea" value={f.deskripsi} onChange={ubah("deskripsi")} />
      </Field>

      <Field id="alamat" label="Alamat / lokasi COD" error={errors.alamat}>
        <input id="alamat" className="input" value={f.alamat} onChange={ubah("alamat")} />
      </Field>

      <div className="actions" style={{ alignItems: "center" }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={gunakanLokasi}>
          Gunakan lokasi saya
        </button>
        {infoLokasi && <span className="field-hint">{infoLokasi}</span>}
      </div>

      <Field id="whatsapp" label="Nomor WhatsApp" error={errors.whatsapp}>
        <input id="whatsapp" type="tel" className="input" value={f.whatsapp} onChange={ubah("whatsapp")} />
      </Field>

      <button className="btn btn-block" disabled={loading}>
        {loading ? "Menyimpan..." : "Pasang barang"}
      </button>
    </form>
  );
}
