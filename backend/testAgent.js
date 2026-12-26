
const { runAgent } = require("./services/agentService");

async function testAgent() {
    try {
        console.log("Testing ShetVima AI Agent...\n");

        const result = await runAgent(
            "मी लातूरचा शेतकरी आहे. माझ्या सोयाबीन पिकाचे अतिवृष्टीमुळे नुकसान झाले आहे. माझा पीक विमा चालू आहे. मला क्लेम कसा करायचा आणि कोणती कागदपत्रे लागतील?",
            "mr"
        );

        console.log("\nFINAL AGENT RESPONSE:\n");
        console.log(JSON.stringify(result, null, 2));

    } catch (error) {
        console.error("Agent Error:", error.message);
        process.exitCode = 1;
    }
}

testAgent();
