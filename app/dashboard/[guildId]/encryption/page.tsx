"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Lock, KeyRound, Shield, EyeOff, Hash, FileCode, CheckCircle2 } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, Select, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  defaultCipher: "aes256", // aes256 | base64 | rot13 | hex
  customCipherKey: "astral-owls-master-secret-key",
  encryptedChannels: "",
  decryptAllowedRoles: "",
  autoDeletePlaintext: true,
  logDecryptions: true,
  logChannelId: "",
};

const CIPHERS = [
  { value: "aes256", label: "AES-256 (Military-grade Encryption)" },
  { value: "base64", label: "Base64 (Standard Encoding)" },
  { value: "rot13", label: "ROT13 / Caesar Cipher" },
  { value: "hex", label: "Hexadecimal Byte Cipher" },
];

export default function EncryptionPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "encryption", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/encryption`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Encryption & Secret Ciphers"
      description="Protect sensitive messages with AES-256 encryption, auto-decode in authorized channels, and manage cryptographic keys."
      icon={Lock}
      iconColor="text-cyan-accent"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-cyan-accent">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-cyan-accent/20 text-cyan-accent border border-cyan-accent/40">NEW</span>
          <span className="text-white text-sm font-semibold">AES-256 Cryptographic Engine Ready</span>
        </div>
      </div>

      <ConfigSection title="Master Switch & Cipher Algorithm">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Encryption Commands (>encrypt / >decrypt)"
          description="Allows members with permission to encrypt and decrypt sensitive strings."
        />
        <Select
          label="Default Cipher Algorithm"
          value={c.defaultCipher}
          options={CIPHERS}
          onChange={(v) => update({ defaultCipher: v })}
        />
        <TextInput
          label="Server Encryption Key / Salt"
          value={c.customCipherKey}
          onChange={(v) => update({ customCipherKey: v })}
          placeholder="Enter a secure random secret key..."
          description="Used to symmetrically encrypt server-bound payloads."
        />
      </ConfigSection>

      <ConfigSection title="Auto-Encrypted Channels & Roles">
        <TextInput
          label="Encrypted Channels (IDs comma-separated)"
          value={c.encryptedChannels}
          onChange={(v) => update({ encryptedChannels: v })}
          placeholder="e.g. 123456789012345678, 987654321098765432"
          description="Messages sent in these channels are automatically encrypted by the bot."
        />
        <TextInput
          label="Roles Allowed to Decrypt (IDs comma-separated)"
          value={c.decryptAllowedRoles}
          onChange={(v) => update({ decryptAllowedRoles: v })}
          placeholder="e.g. 123456789012345678"
          description="Only users with these roles can view plaintext outputs."
        />
        <Toggle
          checked={c.autoDeletePlaintext}
          onChange={(v) => update({ autoDeletePlaintext: v })}
          label="Auto-Delete Original Plaintext Message"
          description="Removes the user's unencrypted original message for maximum privacy."
        />
      </ConfigSection>

      <ConfigSection title="Audit Logs">
        <Toggle
          checked={c.logDecryptions}
          onChange={(v) => update({ logDecryptions: v })}
          label="Log Decryption Access Attempts"
        />
        <TextInput
          label="Encryption Log Channel ID"
          value={c.logChannelId}
          onChange={(v) => update({ logChannelId: v })}
          placeholder="e.g. 123456789012345678"
        />
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Encryption Settings"
      />
    </ModulePage>
  );
}
