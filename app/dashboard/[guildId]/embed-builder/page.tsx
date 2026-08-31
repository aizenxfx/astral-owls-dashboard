"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Code2, Send, Plus, Trash2 } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";

interface EmbedField { name: string; value: string; inline: boolean }
interface Embed {
  title: string; description: string; color: string; url: string;
  authorName: string; authorIconUrl: string;
  thumbnail: string; image: string;
  footerText: string; footerIconUrl: string;
  timestamp: boolean;
  fields: EmbedField[];
}

const DEFAULT_EMBED: Embed = {
  title: "Embed Title", description: "Embed description goes here.",
  color: "#5865F2", url: "", authorName: "", authorIconUrl: "",
  thumbnail: "", image: "", footerText: "", footerIconUrl: "",
  timestamp: false, fields: [],
};

function EmbedPreview({ embed }: { embed: Embed }) {
  const hex = embed.color || "#5865F2";
  return (
    <div className="border-l-4 rounded-lg overflow-hidden bg-[#2b2d31] max-w-md"
      style={{ borderLeftColor: hex }}>
      <div className="p-4 space-y-2">
        {embed.authorName && (
          <div className="flex items-center gap-2">
            {embed.authorIconUrl && <img src={embed.authorIconUrl} className="w-6 h-6 rounded-full" alt="" />}
            <span className="text-sm font-semibold text-white">{embed.authorName}</span>
          </div>
        )}
        {embed.title && <div className="font-bold text-white text-base">{embed.title}</div>}
        {embed.description && <div className="text-sm text-gray-300 whitespace-pre-wrap">{embed.description}</div>}
        {embed.image && <img src={embed.image} className="w-full rounded-lg mt-2" alt="" />}
        {embed.fields.length > 0 && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            {embed.fields.map((f, i) => (
              <div key={i} className={f.inline ? "" : "col-span-3"}>
                <div className="text-xs font-bold text-white">{f.name}</div>
                <div className="text-xs text-gray-300">{f.value}</div>
              </div>
            ))}
          </div>
        )}
        {embed.thumbnail && (
          <div className="absolute top-4 right-4">
            <img src={embed.thumbnail} className="w-16 h-16 rounded-lg" alt="" />
          </div>
        )}
        {(embed.footerText || embed.timestamp) && (
          <div className="flex items-center gap-2 pt-1">
            {embed.footerIconUrl && <img src={embed.footerIconUrl} className="w-4 h-4 rounded-full" alt="" />}
            <span className="text-xs text-gray-400">
              {embed.footerText}
              {embed.footerText && embed.timestamp && " · "}
              {embed.timestamp && new Date().toLocaleString()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function EmbedBuilderPage() {
  const { guildId } = useParams() as { guildId: string };
  const [embed, setEmbed] = useState<Embed>(DEFAULT_EMBED);
  const [channelId, setChannelId] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const update = (patch: Partial<Embed>) => setEmbed((e) => ({ ...e, ...patch }));
  const updateField = (i: number, patch: Partial<EmbedField>) =>
    setEmbed((e) => ({ ...e, fields: e.fields.map((f, idx) => idx === i ? { ...f, ...patch } : f) }));
  const addField = () => setEmbed((e) => ({ ...e, fields: [...e.fields, { name: "Field Name", value: "Field value", inline: false }] }));
  const removeField = (i: number) => setEmbed((e) => ({ ...e, fields: e.fields.filter((_, idx) => idx !== i) }));

  const sendEmbed = async () => {
    if (!channelId) return;
    setSending(true); setSendError(null);
    try {
      const discordEmbed: any = {
        title: embed.title || undefined, description: embed.description || undefined,
        color: parseInt(embed.color.replace("#", ""), 16),
        url: embed.url || undefined,
        author: embed.authorName ? { name: embed.authorName, icon_url: embed.authorIconUrl || undefined } : undefined,
        thumbnail: embed.thumbnail ? { url: embed.thumbnail } : undefined,
        image: embed.image ? { url: embed.image } : undefined,
        footer: embed.footerText ? { text: embed.footerText, icon_url: embed.footerIconUrl || undefined } : undefined,
        timestamp: embed.timestamp ? new Date().toISOString() : undefined,
        fields: embed.fields.length > 0 ? embed.fields : undefined,
      };
      const res = await fetch(`/api/embed/${guildId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId, embed: discordEmbed }),
      });
      if (res.ok) { setSent(true); setTimeout(() => setSent(false), 3000); }
      else { const d = await res.json(); setSendError(d.error); }
    } catch { setSendError("Network error"); }
    finally { setSending(false); }
  };

  const inp = "cosmic-input text-sm";

  return (
    <ModulePage
      title="Embed Builder"
      description="Design and send rich Discord embeds visually."
      icon={Code2}
      iconColor="text-purple-neon"
    >
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Editor */}
        <div className="space-y-5">
          <div className="glass-card p-6 space-y-4">
            <h3 className="section-title">Embed Content</h3>
            <div><label className="block text-sm font-semibold text-white mb-1">Title</label>
              <input value={embed.title} onChange={(e) => update({ title: e.target.value })} className={inp} /></div>
            <div><label className="block text-sm font-semibold text-white mb-1">Description</label>
              <textarea value={embed.description} onChange={(e) => update({ description: e.target.value })}
                rows={4} className={`${inp} resize-y`} /></div>
            <div className="flex gap-4">
              <div className="flex-1"><label className="block text-sm font-semibold text-white mb-1">URL</label>
                <input value={embed.url} onChange={(e) => update({ url: e.target.value })} className={inp} placeholder="https://…" /></div>
              <div><label className="block text-sm font-semibold text-white mb-1">Color</label>
                <input type="color" value={embed.color} onChange={(e) => update({ color: e.target.value })}
                  className="w-12 h-10 rounded-lg border border-navy-border bg-navy-deep cursor-pointer" /></div>
            </div>
          </div>

          <div className="glass-card p-6 space-y-4">
            <h3 className="section-title">Author & Media</h3>
            <div><label className="block text-sm font-semibold text-white mb-1">Author Name</label>
              <input value={embed.authorName} onChange={(e) => update({ authorName: e.target.value })} className={inp} /></div>
            <div><label className="block text-sm font-semibold text-white mb-1">Author Icon URL</label>
              <input value={embed.authorIconUrl} onChange={(e) => update({ authorIconUrl: e.target.value })} className={inp} placeholder="https://…" /></div>
            <div><label className="block text-sm font-semibold text-white mb-1">Thumbnail URL</label>
              <input value={embed.thumbnail} onChange={(e) => update({ thumbnail: e.target.value })} className={inp} placeholder="https://…" /></div>
            <div><label className="block text-sm font-semibold text-white mb-1">Image URL</label>
              <input value={embed.image} onChange={(e) => update({ image: e.target.value })} className={inp} placeholder="https://…" /></div>
          </div>

          <div className="glass-card p-6 space-y-4">
            <h3 className="section-title">Footer</h3>
            <div><label className="block text-sm font-semibold text-white mb-1">Footer Text</label>
              <input value={embed.footerText} onChange={(e) => update({ footerText: e.target.value })} className={inp} /></div>
            <div><label className="block text-sm font-semibold text-white mb-1">Footer Icon URL</label>
              <input value={embed.footerIconUrl} onChange={(e) => update({ footerIconUrl: e.target.value })} className={inp} placeholder="https://…" /></div>
            <label className="toggle-track">
              <input type="checkbox" checked={embed.timestamp} onChange={(e) => update({ timestamp: e.target.checked })} />
              <span className="toggle-slider" />
            </label>
            <span className="text-sm text-white ml-3">Include Timestamp</span>
          </div>

          {/* Fields */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="section-title">Fields</h3>
              <button onClick={addField} className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Add Field
              </button>
            </div>
            {embed.fields.map((f, i) => (
              <div key={i} className="bg-navy-deep/50 rounded-xl p-4 space-y-2 border border-navy-border">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-silver-muted font-mono">Field {i + 1}</span>
                  <button onClick={() => removeField(i)} className="text-red-danger hover:text-red-glow transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input value={f.name} onChange={(e) => updateField(i, { name: e.target.value })}
                  placeholder="Field Name" className={`${inp} mb-2`} />
                <input value={f.value} onChange={(e) => updateField(i, { value: e.target.value })}
                  placeholder="Field Value" className={inp} />
                <label className="flex items-center gap-2 text-sm text-silver-muted mt-1">
                  <input type="checkbox" checked={f.inline} onChange={(e) => updateField(i, { inline: e.target.checked })}
                    className="accent-blue-bright" />
                  Inline
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Preview + Send */}
        <div className="space-y-5">
          <div className="glass-card p-6">
            <h3 className="section-title mb-4">Live Preview</h3>
            <div className="relative">
              <EmbedPreview embed={embed} />
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="section-title mb-4"><Send className="w-4 h-4 text-green-success" /> Send Embed</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-white mb-1">Channel ID</label>
                <input value={channelId} onChange={(e) => setChannelId(e.target.value)}
                  placeholder="Target channel ID" className={inp} />
              </div>
              <button onClick={sendEmbed} disabled={sending || !channelId}
                className="btn-primary w-full flex items-center justify-center gap-2">
                <Send className="w-4 h-4" />
                {sending ? "Sending…" : "Send to Channel"}
              </button>
              {sent && <p className="text-green-success text-sm text-center">✓ Embed sent successfully!</p>}
              {sendError && <p className="text-red-danger text-sm text-center">{sendError}</p>}
            </div>
          </div>
        </div>
      </div>
    </ModulePage>
  );
}
