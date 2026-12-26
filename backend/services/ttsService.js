
const { spawn } = require("child_process");
const path = require("path");

function generateSpeech(text, language = "mr") {
    return new Promise((resolve, reject) => {
        const scriptPath = path.join(__dirname, "ttsService.py");

        const python = spawn(
            process.env.PYTHON_COMMAND || "python",
            [scriptPath],
            { windowsHide: true }
        );

        const audioChunks = [];
        let errorOutput = "";

        const timer = setTimeout(() => {
            python.kill();
            reject(new Error("Speech generation timed out"));
        }, 60000);

        python.stdout.on("data", (chunk) => {
            audioChunks.push(chunk);
        });

        python.stderr.on("data", (chunk) => {
            errorOutput += chunk.toString();
        });

        python.on("error", (error) => {
            clearTimeout(timer);
            reject(error);
        });

        python.stdin.on("error", (error) => {
            clearTimeout(timer);
            reject(error);
        });

        python.on("close", (code) => {
            clearTimeout(timer);

            if (code !== 0) {
                reject(new Error(errorOutput || "Speech generation failed"));
                return;
            }

            const audio = Buffer.concat(audioChunks);

            if (!audio.length) {
                reject(new Error("Empty audio response"));
                return;
            }

            resolve(audio);
        });

        python.stdin.end(
            JSON.stringify({ text, language }),
            "utf8"
        );
    });
}

module.exports = { generateSpeech };
