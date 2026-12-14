import crypto from "crypto";
import { getSupabaseAdmin } from "./supabase";

interface DialogueSegment {
  speaker: "female" | "male";
  text: string;
}

/**
 * Splits a Listening transcript into alternating female/male dialogue turns
 * so multi-speaker TTS generates natural IELTS/CEFR conversations.
 */
export function parseDialogueSegments(transcript: string): DialogueSegment[] {
  const lines = transcript
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("[") && !l.startsWith("==="));

  const segments: DialogueSegment[] = [];
  let toggle: "female" | "male" = "female";

  for (const line of lines) {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0 && colonIdx < 40) {
      const speakerLabel = line.slice(0, colonIdx).toLowerCase();
      const spokenText = line.slice(colonIdx + 1).trim();
      if (!spokenText) continue;

      let voice: "female" | "male" = toggle;
      if (
        speakerLabel.includes("female") ||
        speakerLabel.includes("woman") ||
        speakerLabel.includes("sarah") ||
        speakerLabel.includes("host") ||
        speakerLabel.includes("ms.") ||
        speakerLabel.includes("mrs.")
      ) {
        voice = "female";
      } else if (
        speakerLabel.includes("male") ||
        speakerLabel.includes("man") ||
        speakerLabel.includes("marcus") ||
        speakerLabel.includes("mr.") ||
        speakerLabel.includes("expert")
      ) {
        voice = "male";
      } else {
        toggle = toggle === "female" ? "male" : "female";
      }
      segments.push({ speaker: voice, text: spokenText });
    } else {
      segments.push({ speaker: toggle, text: line });
    }
  }

  return segments.slice(0, 20);
}

/**
 * Generates an MP3 track via Google Cloud Text-to-Speech (when GOOGLE_CLOUD_TTS_API_KEY is configured)
 * and uploads it to Supabase Storage (`listening-audio` bucket) for fast cached playback on Vercel.
 * Returns null gracefully when TTS or Storage is not configured so Web Speech fallback activates.
 */
export async function generateAndStoreListeningAudio(
  transcript: string
): Promise<string | null> {
  const ttsKey = process.env.GOOGLE_CLOUD_TTS_API_KEY;
  const sb = getSupabaseAdmin();
  if (!ttsKey || !sb) {
    return null;
  }

  try {
    const segments = parseDialogueSegments(transcript);
    if (segments.length === 0) return null;

    const buffers: Buffer[] = [];
    for (const seg of segments) {
      const voiceName =
        seg.speaker === "female" ? "en-GB-Neural2-A" : "en-GB-Neural2-B";
      const res = await fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(ttsKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: { text: seg.text },
            voice: {
              languageCode: "en-GB",
              name: voiceName,
            },
            audioConfig: {
              audioEncoding: "MP3",
              speakingRate: 0.98,
            },
          }),
        }
      );

      if (!res.ok) continue;
      const json = (await res.json()) as { audioContent?: string };
      if (json.audioContent) {
        buffers.push(Buffer.from(json.audioContent, "base64"));
      }
    }

    if (buffers.length === 0) return null;
    const combinedMp3 = Buffer.concat(buffers);
    const fileName = `tracks/${crypto.randomUUID()}.mp3`;

    const { error: uploadError } = await sb.storage
      .from("listening-audio")
      .upload(fileName, combinedMp3, {
        contentType: "audio/mpeg",
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase audio upload error:", uploadError.message);
      return null;
    }

    const { data: publicUrlData } = sb.storage
      .from("listening-audio")
      .getPublicUrl(fileName);

    return publicUrlData?.publicUrl ?? null;
  } catch (error) {
    console.error("Listening TTS generation error:", error);
    return null;
  }
}
