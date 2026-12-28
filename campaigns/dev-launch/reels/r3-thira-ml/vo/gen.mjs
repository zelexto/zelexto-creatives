import { KokoroTTS } from "kokoro-js"; import fs from "fs";
const [voice, speed, out] = [process.argv[2], parseFloat(process.argv[3]), process.argv[4]];
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });
fs.mkdirSync(out, { recursive: true });
const lines = JSON.parse(fs.readFileSync("lines-en.json", "utf8"));
for (let i = 0; i < lines.length; i++) { const a = await tts.generate(lines[i], { voice, speed }); await a.save(`${out}/l${i + 1}.wav`); console.log(i + 1, (a.audio.length / a.sampling_rate).toFixed(2)); }
