"use client";

import { useRef, useState } from "react";
import { CalendarDays, Check, ImagePlus, Loader2, Save, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { MAX_AVATAR_BYTES } from "@/lib/constants";
import { useCurrentUser } from "@/components/app/user-context";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SessionUser } from "@/lib/types";

export function ProfileForm() {
  const { user, setUser } = useCurrentUser();
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const dirty = name.trim() !== user.name;
  const nameError = name.trim().length < 2 ? "Use at least 2 characters." : null;

  const save = async () => {
    if (nameError || !dirty) return;
    setSaving(true);
    setSaved(false);
    try {
      const data = await apiFetch<{ user: SessionUser }>("/api/me", {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim() }),
      });
      setUser(data.user);
      setName(data.user.name);
      setSaved(true);
      toast.success("Profile updated");
      window.setTimeout(() => setSaved(false), 1800);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const upload = async (file: File) => {
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Avatars must be under 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", "avatar");
      const data = await apiFetch<{
        asset: { url: string; publicId: string };
      }>("/api/upload", { method: "POST", body: form });
      setUser({ ...user, image: data.asset.url, imagePublicId: data.asset.publicId });
      toast.success("New look, nice.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't upload that image.");
    } finally {
      setUploading(false);
    }
  };

  const removeAvatar = async () => {
    if (!user.imagePublicId) return;
    setUploading(true);
    try {
      await apiFetch("/api/upload", {
        method: "DELETE",
        body: JSON.stringify({ publicId: user.imagePublicId }),
      });
      setUser({ ...user, image: null, imagePublicId: null });
      toast.success("Avatar removed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't remove your avatar.");
    } finally {
      setUploading(false);
    }
  };

  const memberSince = new Date(user.createdAt).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
        <div className="relative h-28 bg-[linear-gradient(120deg,var(--accent),var(--pink)_55%,var(--orange))]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.35),transparent_60%)]" />
        </div>

        <div className="px-5 pb-5 sm:px-6">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-end gap-3.5">
              <div className="relative">
                <Avatar
                  src={user.image}
                  name={user.name}
                  className="size-20 border-4 border-surface shadow-lift"
                />
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={uploading}
                  aria-label="Upload avatar"
                  className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-full border-2 border-surface bg-accent text-white shadow-soft transition-transform hover:scale-105"
                >
                  {uploading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="size-3.5" />
                  )}
                </button>
              </div>

              <div className="pb-1">
                <p className="font-display text-lg font-semibold leading-tight text-ink">
                  {user.name}
                </p>
                <p className="text-xs text-muted">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pb-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
              >
                <Upload className="size-3.5" />
                Change photo
              </Button>
              {user.image ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger-soft"
                  onClick={removeAvatar}
                  disabled={uploading}
                >
                  <Trash2 className="size-3.5" />
                  Remove
                </Button>
              ) : null}
            </div>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-2xs text-muted">
            <CalendarDays className="size-3" />
            Member since {memberSince} · Avatars hosted on Cloudinary
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-base font-semibold tracking-tight text-ink">
          Personal details
        </h2>
        <p className="mt-0.5 text-xs text-muted">This is how Dayflow greets you.</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink-soft">Display name</span>
            <Input
              value={name}
              maxLength={60}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void save();
              }}
              aria-invalid={Boolean(nameError)}
            />
            {nameError ? <span className="mt-1.5 block text-xs text-danger">{nameError}</span> : null}
          </label>

          <label className="block">
            <span className="mb-1.5 flex items-center justify-between text-xs font-semibold text-ink-soft">
              Email
              <span className="text-2xs font-normal text-muted">Locked</span>
            </span>
            <Input value={user.email} disabled readOnly className="bg-surface-muted" />
          </label>
        </div>

        <div className="mt-4 flex justify-end">
          <Button
            onClick={save}
            disabled={saving || !dirty || Boolean(nameError)}
            className="min-w-32"
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : saved ? (
              <Check className="size-4" />
            ) : (
              <Save className="size-4" />
            )}
            {saving ? "Saving…" : saved ? "Saved" : "Save changes"}
          </Button>
        </div>
      </section>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}
