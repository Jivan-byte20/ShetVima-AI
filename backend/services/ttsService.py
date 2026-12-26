
import asyncio
import sys
import json
import edge_tts

async def generate_audio():
    data = json.loads(sys.stdin.buffer.read().decode("utf-8"))

    text = data["text"].strip()
    language = data.get("language", "mr")

    voices = {
        "mr": "mr-IN-AarohiNeural",
        "en": "en-IN-NeerjaNeural"
    }

    voice = voices.get(language, voices["mr"])

    if not text:
        raise ValueError("Text is required")

    communicate = edge_tts.Communicate(
        text=text,
        voice=voice,
        rate="-5%",
        volume="+0%"
    )

    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            sys.stdout.buffer.write(chunk["data"])

    sys.stdout.buffer.flush()

if __name__ == "__main__":
    asyncio.run(generate_audio())
