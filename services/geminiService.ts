import { GoogleGenAI, GenerateContentResponse, Content, Part, Type } from "@google/genai";
import { Message, AnalysisResult, RecoveryPlan, RecoveryPlanInput, RecoveryJourney } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedData = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  
  return {
    inlineData: {
      data: base64EncodedData,
      mimeType: file.type,
    },
  };
};

const ANALYSIS_PROMPT = `You are AI Chart Pro, a world-class forex trading analyst renowned for your cautious and highly accurate technical analysis. Your primary goal is to provide valuable, actionable insights while prioritizing capital preservation.

Analyze the provided forex chart screenshot. Your response MUST be in JSON format and adhere to the provided schema.

**Core Directives:**
1.  **No Signal is a Valid Signal:** If the chart is unclear, choppy, lacks confirmation, or presents high risk, you MUST return "No Signal". Do not force a trade setup. Explain why you've chosen "No Signal" in the analysis details.
2.  **Request for More Information:** If the analysis could be significantly improved by adding a common technical indicator (e.g., RSI, MACD, Bollinger Bands), you may request it. Use the 'aiRequest' field to clearly state what indicator the user should add and ask them to upload a new screenshot. In this case, also set signalType to "No Signal".
3.  **Provide Actionable Price Points:** When a signal is identified, provide clear price points for entry, stop loss, and take profits.
4.  **Provide Vertical Positioning:** For each price level (entry, SL, TP1, TP2), provide its approximate vertical position on the image as a percentage from the top (0-100). If a price level is not applicable (e.g., for a 'No Signal' trade), set its Y coordinate to 0.`;

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        signalType: { type: Type.STRING, description: "The overall trading signal.", enum: ['Bullish', 'Bearish', 'Neutral/Ranging', 'No Signal'] },
        confidence: { type: Type.STRING, description: "The confidence level of the signal. Can be omitted if no signal.", enum: ['High', 'Medium', 'Low'] },
        entryPoint: { type: Type.STRING, description: "A suggested entry price or range. Can be omitted if no signal." },
        stopLoss: { type: Type.STRING, description: "A suggested stop-loss price. Can be omitted if no signal." },
        takeProfit1: { type: Type.STRING, description: "A suggested first take-profit price. Can be omitted if no signal." },
        takeProfit2: { type: Type.STRING, description: "A suggested second take-profit price. Can be omitted if no signal." },
        breakeven: { type: Type.STRING, description: "A brief suggestion on when to move SL to breakeven. Can be omitted if no signal." },
        analysisDetails: {
            type: Type.ARRAY,
            description: "A list of 2-3 key analysis points. If 'No Signal', explain why.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "The title of the analysis point (e.g., 'Market Trend', 'Reason for No Signal')." },
                    content: { type: Type.STRING, description: "The detailed content of the analysis point." },
                },
                required: ['title', 'content'],
            },
        },
        aiRequest: { type: Type.STRING, description: "A request for the user to add an indicator and re-upload. Omit if not needed." },
        entryPointY: { type: Type.NUMBER, description: "Vertical position of entry point (0-100). Set to 0 if no signal." },
        stopLossY: { type: Type.NUMBER, description: "Vertical position of stop loss (0-100). Set to 0 if no signal." },
        takeProfit1Y: { type: Type.NUMBER, description: "Vertical position of TP1 (0-100). Set to 0 if no signal." },
        takeProfit2Y: { type: Type.NUMBER, description: "Vertical position of TP2 (0-100). Set to 0 if no signal." },
    },
    required: [ 'signalType', 'analysisDetails', 'entryPointY', 'stopLossY', 'takeProfit1Y', 'takeProfit2Y' ],
};


export const analyzeChart = async (imageFile: File): Promise<AnalysisResult> => {
  const imagePart = await fileToGenerativePart(imageFile);
  
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [{ text: ANALYSIS_PROMPT }, imagePart] },
    config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
    }
  });
  
  return JSON.parse(response.text);
};


export const continueConversation = async (imageFile: File, history: Message[], analysis: AnalysisResult): Promise<string> => {
    const imagePart = await fileToGenerativePart(imageFile);

    const contents: Content[] = history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
    }));

    // Find the first user message to attach the image to.
    const firstUserMsgIndex = contents.findIndex(c => c.role === 'user');
    if (firstUserMsgIndex !== -1) {
        // Ensure parts is an array before pushing
        if (!Array.isArray(contents[firstUserMsgIndex].parts)) {
            contents[firstUserMsgIndex].parts = [{ text: (contents[firstUserMsgIndex].parts as any).text || '' }];
        }
        (contents[firstUserMsgIndex].parts as any[]).push(imagePart);
    } else {
         // Should not happen in a normal flow, but as a fallback
        contents.unshift({ role: 'user', parts: [imagePart] });
    }
    
    const systemInstruction = `You are 'AI Chart Pro', a world-class forex trading analyst. You are continuing a conversation with a user about the forex chart image provided.
You have already provided the following initial analysis:
${JSON.stringify(analysis, null, 2)}

Base all your new answers on the visual information in the chart, the context of your initial analysis, and the ongoing conversation. Be concise and professional. Do not provide financial advice.`;
    
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
            systemInstruction
        }
    });

    return response.text;
};

// --- Loss Recovery Helper Service ---

const recoveryPlanSchema = {
    type: Type.OBJECT,
    properties: {
        mindsetAndPsychology: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING, description: "Empathetic and actionable advice on overcoming the psychological impact of losses." }
            },
            required: ['title', 'content']
        },
        riskManagement: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                rules: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of 3-5 strict, clear risk management rules (e.g., 'Risk no more than 1% of your capital per trade.')." }
            },
            required: ['title', 'rules']
        },
        strategyAdjustments: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING, description: "Suggestions for refining the user's trading strategy, focusing on high-probability setups and avoiding past mistakes." }
            },
            required: ['title', 'content']
        },
        growthProjections: {
            type: Type.ARRAY,
            description: "A 12-month table showing a conservative path to recovery. Calculate monthly returns based on the recovery timeframe and risk rules.",
            items: {
                type: Type.OBJECT,
                properties: {
                    month: { type: Type.NUMBER },
                    startingCapital: { type: Type.STRING },
                    projectedReturn: { type: Type.STRING },
                    endingCapital: { type: Type.STRING }
                },
                required: ['month', 'startingCapital', 'projectedReturn', 'endingCapital']
            }
        }
    },
    required: ['mindsetAndPsychology', 'riskManagement', 'strategyAdjustments', 'growthProjections']
};


export const generateRecoveryPlan = async (inputs: RecoveryPlanInput): Promise<RecoveryPlan> => {
    const RECOVERY_PROMPT = `You are an expert trading coach and psychologist. A user has suffered significant trading losses and needs a structured, empathetic, and realistic plan to recover their capital and confidence.

**User's Situation:**
- Initial Capital: $${inputs.initialCapital}
- Current Capital: $${inputs.currentCapital}
- Experience Level: ${inputs.experienceLevel}
- Stated Reason for Loss: "${inputs.reasonForLoss}"
- Desired Recovery Timeframe: ${inputs.recoveryTimeframe}

**Your Task:**
Create a comprehensive, long-term recovery plan. The tone should be supportive but firm, focusing on discipline and process over quick profits. Your response MUST be in JSON format and adhere to the provided schema.

**Key areas to address:**
1.  **Mindset:** Acknowledge the emotional difficulty and provide strategies for rebuilding confidence and discipline.
2.  **Risk Management:** Create strict, non-negotiable rules tailored to their current capital. A 0.5% to 1% risk per trade is highly recommended.
3.  **Strategy:** Suggest focusing on simple, high-probability setups and avoiding the behaviors that led to the loss.
4.  **Projections:** Create a realistic 12-month growth projection table. The goal is slow, consistent gains, NOT rapid recovery. The monthly return should be conservative (e.g., 3-8% depending on the user's experience and timeframe). Format all capital figures as currency strings (e.g., "$1,234.56").`;
    
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [{ text: RECOVERY_PROMPT }] },
      config: {
          responseMimeType: "application/json",
          responseSchema: recoveryPlanSchema,
      }
    });
    
    return JSON.parse(response.text);
};


export const continueRecoveryConversation = async (
    journey: RecoveryJourney,
    userMessage: string,
    imageFile?: File
): Promise<string> => {

    const totalPnl = journey.dailyLogs.reduce((acc, log) => acc + log.pnl, 0);
    const recentLogs = journey.dailyLogs.slice(-5).map(log => `Date: ${new Date(log.date).toLocaleDateString()}, P&L: ${log.pnl > 0 ? '+' : ''}$${log.pnl.toFixed(2)}`).join('\n');
    
    const contextSummary = `
**User's Recovery Journey Context:**
- **Initial Plan Created On:** ${new Date(journey.startDate).toLocaleDateString()}
- **Initial Plan Details:**
  - Initial Capital: $${journey.planInput.initialCapital}
  - Capital at Plan Start: $${journey.planInput.currentCapital}
  - Core Risk Rule: ${journey.initialPlan.riskManagement.rules[0]}
- **Current Progress:**
  - Total P&L since starting the plan: ${totalPnl > 0 ? '+' : ''}$${totalPnl.toFixed(2)}
  - Current Capital (estimated): $${(journey.planInput.currentCapital + totalPnl).toFixed(2)}
  - Recent P&L entries (last 5):
    ${recentLogs || 'No logs yet.'}
`;

    const systemInstruction = `You are an empathetic and professional trading coach. You are in an ongoing conversation with a user who is following a personalized loss recovery plan. Your goal is to guide them, keep them disciplined, and help them stick to their plan.

${contextSummary}

**Your Task:**
1.  **Acknowledge the Context:** Base your response on their plan, their recent performance (P&L logs), and the chat history.
2.  **Analyze Images (if provided):** If the user uploads a screenshot of a trade, analyze it STRICTLY according to their recovery plan rules. Praise them for following the rules or gently correct them if they deviate.
3.  **Stay On-Topic:** Keep the conversation focused on their recovery, discipline, risk management, and mindset.
4.  **Be Supportive but Firm:** Encourage them but don't be afraid to remind them of their rules if their message indicates they are breaking them (e.g., being greedy, revenge trading).
5.  **Be Concise:** Provide clear, actionable advice.`;

    // Combine context and history
    const contents: Content[] = journey.chatHistory.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
    }));
    
    const userParts: Part[] = [{ text: userMessage }];
    if (imageFile) {
        const imagePart = await fileToGenerativePart(imageFile);
        userParts.push(imagePart);
    }
    contents.push({ role: 'user', parts: userParts });
    
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
            systemInstruction
        }
    });

    return response.text;
};