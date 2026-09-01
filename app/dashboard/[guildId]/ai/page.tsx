"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Bot, Sparkles, MessageSquare, Cpu, Shield, Zap, Sliders } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, Select, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  modelEngine: "gemini-2.0-flash",
  aiChannels: "",
  systemPrompt: "You are Astral Owls AI, a hyper-intelligent, helpful, and friendly Discord assistant. Keep answers concise, helpful, and formatted cleanly with markdown.",
  enableDirectMentions: true,
  enableSmartReplies: true,
  enableChatSummaries: true,
  enableAiImageGen: true,
  maxTokens: 1000,
  temperature: 0.7,
  rateLimitPerUserMin: 10,
  allowedRoles: "",
};

const MODELS = [
  { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash (Fast & Smart)" },
  { value: "gemini-1.5-pro", label: "Gemini 1.5 Pro (Deep Reasoning)" },
  { value: "gpt-4o", label: "GPT-4o (OpenAI)" },
  { value: "claude-3-5-sonnet", label: "Claude 3.5 Sonnet (Anthropic)" },
];

export default function AiAssistantPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "ai", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/ai`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="AI Assistant & Chatbot"
      description="Next-generation AI chatbot with Gemini, GPT-4o, and Claude models. Dedicated AI channels, conversational memory, and summaries."
      icon={Bot}
      iconColor="text-cyan-accent"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-cyan-accent">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-cyan-accent/20 text-cyan-accent border border-cyan-accent/40">NEW</span>
          <span className="text-white text-sm font-semibold">Gemini 2.0 Neural Engine Integrated</span>
        </div>
      </div>

      <ConfigSection title="Master Switch & Model Selection">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable AI Assistant"
          description="Enables AI conversational responses in designated channels and on bot mentions."
        />
        <Select
          label="AI Model Engine"
          value={c.modelEngine}
          options={MODELS}
          onChange={(v) => update({ modelEngine: v })}
          description="Select the underlying large language model powering responses."
        />
      </ConfigSection>

      <ConfigSection title="AI Persona & System Prompt">
        <TextInput
          label="Custom System Prompt & Persona"
          value={c.systemPrompt}
          onChange={(v) => update({ systemPrompt: v })}
          multiline
          rows={4}
          description="Define the bot's tone, rules, personality, and knowledge guidelines."
        />
      </ConfigSection>

      <ConfigSection title="Channels & Triggers">
        <TextInput
          label="Dedicated AI Chat Channels (IDs comma-separated)"
          value={c.aiChannels}
          onChange={(v) => update({ aiChannels: v })}
          placeholder="e.g. 123456789012345678, 987654321098765432"
          description="In these channels, members can chat without needing to tag the bot."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <Toggle
            checked={c.enableDirectMentions}
            onChange={(v) => update({ enableDirectMentions: v })}
            label="Respond on @Astral Owls Mentions"
            description="Respond to questions anywhere the bot is tagged."
          />
          <Toggle
            checked={c.enableChatSummaries}
            onChange={(v) => update({ enableChatSummaries: v })}
            label="Enable >summarize Command"
            description="AI summarizes the last 100 chat messages in the channel."
          />
          <Toggle
            checked={c.enableAiImageGen}
            onChange={(v) => update({ enableAiImageGen: v })}
            label="Enable >imagine / Image Generation"
            description="Generate AI imagery directly in Discord."
          />
          <Toggle
            checked={c.enableSmartReplies}
            onChange={(v) => update({ enableSmartReplies: v })}
            label="Smart Thread Continuation"
            description="Maintains conversation context inside Discord threads."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Rate Limiting & Token Budget">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberInput
            label="Max Tokens Per Response"
            value={c.maxTokens}
            onChange={(v) => update({ maxTokens: v })}
            min={100}
            max={4000}
          />
          <NumberInput
            label="User Rate Limit (Prompts / Minute)"
            value={c.rateLimitPerUserMin}
            onChange={(v) => update({ rateLimitPerUserMin: v })}
            min={1}
            max={60}
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="AI Settings"
      />
    </ModulePage>
  );
}
