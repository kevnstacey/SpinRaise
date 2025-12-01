
import { GoogleGenAI } from "@google/genai";

// Safely retrieve API key without crashing if process is undefined in browser
const getApiKey = () => {
    try {
        // Strict check for process existence before accessing env
        if (typeof process !== 'undefined' && process && process.env && process.env.API_KEY) {
            return process.env.API_KEY;
        }
    } catch (e) {
        // Ignore errors if process is not defined
    }
    return null;
};

const getClient = () => {
    const apiKey = getApiKey();
    // In a real app, you might default to a backend proxy if no key is found.
    // For this MVP/Demo, we return null gracefully.
    if (!apiKey) {
        return null;
    }
    return new GoogleGenAI({ apiKey });
}

export const generatePrizeDescription = async (prizeName: string, nonprofitName: string): Promise<string> => {
    const ai = getClient();
    if (!ai) return "Exciting prize from our sponsors!";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Write a short, punchy, exciting 1-sentence description for a prize named "${prizeName}" being given away by a nonprofit organization named "${nonprofitName}". Do not use quotes.`,
        });
        return response.text || "A wonderful prize awaiting you!";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "A premium reward for your generous donation.";
    }
};

export const generateRedemptionInstructions = async (prizeName: string): Promise<string> => {
    const ai = getClient();
    if (!ai) return "Show this screen to a staff member to claim.";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Write 3 short bullet points on how to redeem a prize like "${prizeName}" at a gala event. Keep it generic but professional.`,
        });
        return response.text || "Contact the organizer to claim.";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Visit the front desk to claim your prize.";
    }
};

export const generateEmailTemplate = async (nonprofitName: string): Promise<string> => {
    const ai = getClient();
    if (!ai) return `Hi,\n\nThanks for supporting ${nonprofitName}.\n\nYou won: {{prize}}\n\nCode: {{code}}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Write a warm, professional email template for a donor who won a prize at a fundraiser for "${nonprofitName}". 
            Use "{{prize}}" as the placeholder for the prize name.
            Use "{{code}}" as the placeholder for the redemption code.
            Use "{{campaign}}" as the placeholder for the event name.
            Keep it under 100 words. Do not include a subject line.`,
        });
        return response.text || "";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "";
    }
};