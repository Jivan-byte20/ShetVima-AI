
const { generateResponse } = require("./services/aiService");

async function testAI() {
    try {
        console.log("Connecting to ShetVima AI...");

        const response = await generateResponse(
            "तुझे नाव काय आहे आणि तू शेतकऱ्यांना कशी मदत करू शकतोस?"
        );

        console.log("Connection Successful!");
        console.log(response);

    } catch (error) {
        console.error("Connection Failed:", error.message);
    }
}

testAI();
