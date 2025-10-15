// chatbot.js

import OpenAI from "openai";
import dotenv from "dotenv";
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

// 1. Environment Setup: Load token from .env file
dotenv.config();

// Get GitHub token for API authentication
const token = process.env["GITHUB_TOKEN"];

// GitHub's recommended model endpoint for inference
const endpoint = "https://api.github.com/copilot/rest/v1"; 

// Model for conversational AI (using the path relative to the endpoint)
const modelPath = "engines/copilot-gpt4-2024-05";

// --- API Initialization ---
export async function main() {
    // Initialize OpenAI client with GitHub's endpoint
    const client = new OpenAI({ 
        baseURL: endpoint, 
        apiKey: token 
    });

    // Set up readline interface for command-line interaction
    const rl = readline.createInterface({ input, output });

    // Initialize conversation history with system message to define AI behavior
    // CRITICAL for memory and 'Coding Assistance Features'
    let messages = [
        { 
            role: "system", 
            content: "You are an expert, multi-lingual coding assistant. Respond to user questions about programming concepts, provide clear code examples, help with debugging, and advise on best practices."
        }
    ];
    
    // Provide user instructions
    console.log('🤖 Starting Coding Assistant. Type "exit" or "quit" to end the chat.');
    console.log('---------------------------------------------------------------------');

    // --- Conversation Logic: Implement the loop ---
    while (true) {
        // Get user input (blocking call)
        const input = await rl.question('You: ');
        
        // Allow the user to exit the chat gracefully
        if (input.trim().toLowerCase() === "exit" || input.trim().toLowerCase() === "quit") {
            console.log("\n👋 Goodbye! Happy Coding!");
            rl.close();
            break;
        }
        
        // Add user message to conversation history
        messages.push({ role: "user", content: input });

        // --- Error Handling & Exchange ---
        try {
            // Send entire conversation history to maintain context (memory)
            const response = await client.chat.completions.create({
                messages: messages, // CRITICAL: Sends history for memory
                model: modelPath
            });

            // Extract and display AI response
            const reply = response.choices[0].message.content;
            console.log("\nAssistant:", reply, "\n"); // Added extra line for readability
            
            // Add AI response to conversation history for future context (memory)
            messages.push({ role: "assistant", content: reply });

        } catch (err) {
            // Handle API errors gracefully
            console.error("\n❌ An API error occurred:", err.message);
            if (err.status === 401) {
                console.error("CRITICAL: Unauthorized. Please verify your GITHUB_TOKEN and Fine-Grained PAT permissions (Models:Read).");
            }
            // Remove the last user message so the next turn doesn't repeat the failed request
            messages.pop(); 
            // Continue the loop
        }
    }
}

// Execute main function with error handling
main().catch((err) => {
    // Catches errors during main function initialization
    console.error("The chatbot encountered a fatal initialization error:", err.message);
});