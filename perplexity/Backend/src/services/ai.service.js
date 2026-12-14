import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
// import { ChatMistralAI } from "@langchain/mistralai"
import { HumanMessage, SystemMessage, AIMessage, tool, createAgent } from "langchain";
import * as z from "zod";
// import { searchInternet } from "./internet.service.js";

const geminiModel = new ChatGoogleGenerativeAI({
    model: "gemini-flash-latest",
    apiKey: process.env.GEMINI_API_KEY ,
    maxRetries: 1,
});

// yeh doosri baar doosra model isliye try kiya becoz ai ki chat ka title ai khud generate krte usi ke liye par hum gemini se hi krenge

// const mistralModel = new ChatMistralAI({
//     model: "mistral-medium-latest",
//     apiKey: process.env.MISTRAL_API_KEY
// })

// const searchInternetTool = tool(
//     searchInternet,
//     {
//         name: "searchInternet",
//         description: "Use this tool to get the latest information from the internet.",
//         schema: z.object({
//             query: z.string().describe("The search query to look up on the internet.")
//         })
//     }
// )

const agent = createAgent({
    model: geminiModel,
    // tools: [ searchInternetTool ],
});


// export async function generateResponse(messages) {
//     try {
//         // Convert MongoDB messages into LangChain message objects
//         console.log("STEP 2: GENERATE RESPONSE STARTED");
//         console.log("MESSAGES RECEIVED:", messages);
        
//         const formattedMessages = messages
//             .filter(msg => msg.role === "user" || msg.role === "ai")
//             .map(msg => {
//                 if (msg.role === "user") {
//                     return new HumanMessage(msg.content);
//                 }

//                 return new AIMessage(msg.content);
//             });
// console.log("FORMATTED MESSAGES:", formattedMessages);
//         // Invoke LangChain agent
//         const response = await agent.invoke({
//             messages: [
//                 new SystemMessage(`
//                     You are a helpful and precise assistant.

//                     - Give clear and accurate answers.
//                     - Explain concepts in simple language.
//                     - If you don't know something, say so.
//                     - If a question requires up-to-date information,
//                       use the searchInternet tool when available.
//                 `),

//                 ...formattedMessages
//             ]
//         });
//         console.log("STEP 3: AI RESPONSE:", response);
//         // Extract the latest AI response
//         const lastMessage = response.messages[
//             response.messages.length - 1
//         ];

//         return typeof lastMessage.content === "string"
//             ? lastMessage.content
//             : lastMessage.content
//                 .map(block => block.text || "")
//                 .join("");

//     } catch (error) {
//         console.error("GENERATE RESPONSE ERROR:", error);
//         throw error;
//     }
// }


// export async function generateChatTitle(message) {
//     try {
//         console.log("STEP 1: TITLE GENERATION STARTED");

//         const response = await agent.invoke({
//             messages: [
//                 new SystemMessage(
//                     "Generate a concise title in 2-4 words."
//                 ),
//                 new HumanMessage(message)
//             ]
//         });

//         console.log("STEP 2: TITLE GENERATED");

//         const title = response.messages[
//             response.messages.length - 1
//         ].content;

//         console.log("FINAL TITLE:", title);

//         return title;

//     } catch (error) {
//         console.error("TITLE GENERATION FAILED:");
//         console.error(error);

//         throw error;
//     }
// }

function extractText(content) {
    return typeof content === "string"
        ? content
        : content.map(block => block.text || "").join("");
}

export async function generateResponse(messages) {
    const formattedMessages = messages
        .filter(msg => msg.role === "user" || msg.role === "ai")
        .map(msg =>
            msg.role === "user"
                ? new HumanMessage(msg.content)
                : new AIMessage(msg.content)
        );

    const response = await geminiModel.invoke(
        [
            new SystemMessage(`
                You are a helpful and precise assistant.
                - Give clear and accurate answers.
                - Explain concepts in simple language.
                - If you don't know something, say so.
                - You cannot browse the internet. If a question needs very recent
                  information, answer from what you know and mention it may be outdated.
            `),
            ...formattedMessages,
        ],
        { signal: AbortSignal.timeout(60000) }
    );

    const text = extractText(response.content).trim();

    if (!text) {
        throw new Error("The AI returned an empty response. Please try again.");
    }

    return text;
}

export async function generateChatTitle(message) {
    const response = await geminiModel.invoke([
        new SystemMessage("Generate a concise title in 2-4 words. Reply with the title only."),
        new HumanMessage(message),
    ]);

    return extractText(response.content).trim() || "New chat";
}