import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini client safely
const apiKey = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper to check if API key exists
export function isGeminiConfigured(): boolean {
  return typeof apiKey === "string" && apiKey.length > 0;
}

export async function generateModuleAnalysis(moduleType: string, inputs: any) {
  if (!isGeminiConfigured()) {
    throw new Error("GEMINI_API_KEY environment variable is not configured on the server.");
  }

  let prompt = "";
  let schema: any = {};

  const { business_name = "", business_idea = "", industry = "", budget = "", target_audience = "", country = "", pitch = "" } = inputs;

  switch (moduleType) {
    case "validator":
      prompt = `Validate the following business idea.
Business Name: ${business_name}
Business Idea: ${business_idea}
Industry: ${industry}
Budget/Capital: ${budget}
Target Audience: ${target_audience}
Target Country: ${country}

Provide realistic market opportunities, major challenges, specific differentiation ideas, description of potential early customers, a concrete step-by-step suggested MVP (Minimum Viable Product), and a calculated viability score (1-100).`;
      
      schema = {
        type: Type.OBJECT,
        properties: {
          market_opportunities: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of top market opportunities."
          },
          challenges: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of potential challenges and roadblocks."
          },
          differentiation_ideas: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Unique value proposition and differentiation suggestions."
          },
          potential_customers: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Detailed description of early adopters and target buyer segments."
          },
          suggested_mvp: {
            type: Type.STRING,
            description: "A concrete, actionable recommendation on how to build and launch the MVP with low budget."
          },
          viability_score: {
            type: Type.INTEGER,
            description: "Overall viability rating out of 100."
          }
        },
        required: ["market_opportunities", "challenges", "differentiation_ideas", "potential_customers", "suggested_mvp", "viability_score"]
      };
      break;

    case "swot":
      prompt = `Generate a highly professional SWOT analysis for the following startup.
Business Name: ${business_name}
Business Idea: ${business_idea}
Industry: ${industry}

Provide specific Strengths, Weaknesses, Opportunities, and Threats in detailed bullet points.`;

      schema = {
        type: Type.OBJECT,
        properties: {
          strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Internal positive factors, capabilities, assets, or advantages."
          },
          weaknesses: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Internal challenges, resource limitations, or competitive gaps."
          },
          opportunities: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "External market dynamics, trends, or openings that can be leveraged."
          },
          threats: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "External risks, competitors, economic, or regulatory hurdles."
          }
        },
        required: ["strengths", "weaknesses", "opportunities", "threats"]
      };
      break;

    case "roadmap":
      prompt = `Create an interactive startup launch roadmap for:
Business Name: ${business_name}
Business Idea: ${business_idea}
Industry: ${industry}

Generate specific, realistic weekly/monthly objectives for: Week 1, Week 2, Month 1, Month 3, and Month 6. Each objective must have structured actionable tasks.`;

      schema = {
        type: Type.OBJECT,
        properties: {
          timeline: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timeframe: {
                  type: Type.STRING,
                  description: "E.g., 'Week 1', 'Week 2', 'Month 1', 'Month 3', 'Month 6'"
                },
                focus: {
                  type: Type.STRING,
                  description: "High-level goal or main theme for this period."
                },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      is_milestone: { type: Type.BOOLEAN }
                    },
                    required: ["title", "description", "is_milestone"]
                  },
                  description: "Actionable tasks to complete."
                }
              },
              required: ["timeframe", "focus", "tasks"]
            }
          }
        },
        required: ["timeline"]
      };
      break;

    case "marketing":
      prompt = `Generate a list of simple, easy-to-understand marketing ideas for:
Business Name: ${business_name}
Business Idea: ${business_idea}
Industry: ${industry}

Provide short, simple, and direct marketing ideas (do NOT write full template post content, template emails, or script copies). Instead, just list clean, simple ideas of what the business owner can do (e.g. "Create a 30-second video explaining how it works", "Post helpful tips on Instagram", "Join local Facebook groups to answer questions", "Send a simple introductory message to prospective local partners"). Keep all wording friendly and simple.`;

      schema = {
        type: Type.OBJECT,
        properties: {
          instagram_ideas: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Instagram / visual content and social media post ideas."
          },
          seo_strategy: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Keyword themes, optimization actions, and technical SEO structure."
          },
          email_campaigns: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Newsletter ideas, subject lines, and cold outreach suggestions."
          },
          content_strategy: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Blog topics, formats, and distribution platforms."
          },
          influencer_strategy: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Type of influencers to target and outreach templates."
          },
          offline_marketing: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Guerilla, local, or offline customer acquisition tactics."
          },
          budget_recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Suggested allocation of ad spend, software tools, and organic labor."
          }
        },
        required: ["instagram_ideas", "seo_strategy", "email_campaigns", "content_strategy", "influencer_strategy", "offline_marketing", "budget_recommendations"]
      };
      break;

    case "pricing":
      prompt = `Formulate a detailed, premium pricing strategy for:
Business Name: ${business_name}
Business Idea: ${business_idea}
Industry: ${industry}

Provide calculated suggested pricing tiers, a high-ticket premium pricing tier, SaaS or transactional subscription models, bundle/upsell recommendations, and clear discount strategies.`;

      schema = {
        type: Type.OBJECT,
        properties: {
          suggested_pricing: {
            type: Type.STRING,
            description: "Detailed, calculated suggested pricing tier (e.g. Basic/Standard)."
          },
          premium_pricing: {
            type: Type.STRING,
            description: "A premium, high-value, high-ticket pricing tier description."
          },
          subscription_model: {
            type: Type.STRING,
            description: "Recommended monthly/annual subscription structures or microtransactions."
          },
          bundles: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Bundling combinations to increase Average Order Value (AOV)."
          },
          discount_strategy: {
            type: Type.STRING,
            description: "Promotional launch discounts, referral incentives, and loyalty strategy."
          },
          revenue_model: {
            type: Type.STRING,
            description: "How the startup handles margins, transactions, and cashflow."
          }
        },
        required: ["suggested_pricing", "premium_pricing", "subscription_model", "bundles", "discount_strategy", "revenue_model"]
      };
      break;

    case "persona":
      prompt = `Draft a modern customer persona card for an ideal user/customer of:
Business Name: ${business_name}
Business Idea: ${business_idea}
Industry: ${industry}

Create a specific realistic representative profile including name, demographic info (age, occupation, income), distinct problems they face, core goals, and buying behaviors.`;

      schema = {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "A realistic full name for the persona." },
          age: { type: Type.INTEGER, description: "Age of the persona." },
          occupation: { type: Type.STRING, description: "Professional role or occupation." },
          income: { type: Type.STRING, description: "Annual income range." },
          avatar_vibe: { type: Type.STRING, description: "Short description of their visual appearance (e.g., 'Tech-savvy professional with designer glasses')." },
          problems: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Frustrations and pain points the startup can solve."
          },
          goals: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Direct personal or professional aspirations."
          },
          buying_behavior: {
            type: Type.STRING,
            description: "How they make purchase decisions, research products, and handle budgets."
          }
        },
        required: ["name", "age", "occupation", "income", "avatar_vibe", "problems", "goals", "buying_behavior"]
      };
      break;

    case "risk":
      prompt = `Generate a thorough security/regulatory/business risk analysis for:
Business Name: ${business_name}
Business Idea: ${business_idea}
Industry: ${industry}

Detail specifically: Financial, Marketing, Legal/Compliance, Competition, Supply/Operation, and Growth scaling risks, assigning an exact severity level (Low, Medium, High) and offering concrete mitigation strategies.`;

      schema = {
        type: Type.OBJECT,
        properties: {
          risks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, description: "Financial, Marketing, Legal, Competition, Supply, or Growth." },
                description: { type: Type.STRING, description: "Detailed description of the specific threat." },
                severity: { type: Type.STRING, description: "Low, Medium, or High." },
                mitigation: { type: Type.STRING, description: "Actionable steps to minimize or bypass this risk." }
              },
              required: ["category", "description", "severity", "mitigation"]
            }
          }
        },
        required: ["risks"]
      };
      break;

    case "competitor":
      prompt = `Map the competitive landscape for:
Business Name: ${business_name}
Business Idea: ${business_idea}
Industry: ${industry}

Formulate realistic primary and secondary competitors (direct or indirect), analyzing their strengths, weaknesses, unique positioning, and how this startup can differentiate.`;

      schema = {
        type: Type.OBJECT,
        properties: {
          competitors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Competitor or competitor category." },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Their top advantages." },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Their top vulnerabilities." },
                differentiation: { type: Type.STRING, description: "How our startup can beat them." },
                positioning: { type: Type.STRING, description: "Their core brand messaging and focus." }
              },
              required: ["name", "strengths", "weaknesses", "differentiation", "positioning"]
            }
          }
        },
        required: ["competitors"]
      };
      break;

    case "pitch":
      prompt = `As an expert venture capitalist, evaluate this startup pitch deck transcript/pitch details:
Pitch: "${pitch}"

Provide detailed, rigorous feedback on:
1. Clarity (How easily understood is the message?)
2. Business Model (How viable is the monetization?)
3. Problem (How intense is the market pain?)
4. Solution (How effective is the product/service?)
5. Investment Readiness (How prepared is the pitch for institutional capital?)

Provide direct numerical scores (1-100) for each, actionable improvement suggestions, and an overall weighted index score.`;

      schema = {
        type: Type.OBJECT,
        properties: {
          clarity: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              feedback: { type: Type.STRING }
            },
            required: ["score", "feedback"]
          },
          business_model: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              feedback: { type: Type.STRING }
            },
            required: ["score", "feedback"]
          },
          problem: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              feedback: { type: Type.STRING }
            },
            required: ["score", "feedback"]
          },
          solution: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              feedback: { type: Type.STRING }
            },
            required: ["score", "feedback"]
          },
          investment_readiness: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              feedback: { type: Type.STRING }
            },
            required: ["score", "feedback"]
          },
          overall_score: { type: Type.INTEGER, description: "Calculated average score of the pitch." },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Key recommendations to elevate this pitch and make it fundable."
          }
        },
        required: ["clarity", "business_model", "problem", "solution", "investment_readiness", "overall_score", "suggestions"]
      };
      break;

    default:
      throw new Error(`Unknown analysis module type: ${moduleType}`);
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      systemInstruction: "You are FounderOS AI, a helpful and friendly business helper. Your goal is to explain startup planning in extremely simple, easy-to-understand everyday words that anyone can grasp, even if they have never started a business before. Do not use complex business jargon, confusing acronyms, or difficult financial formulas. Give clear, encouraging, and highly practical step-by-step guidance.",
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response text returned from Gemini API");
  }

  return JSON.parse(text.trim());
}

export async function chatWithMentor(history: { role: "user" | "model"; content: string }[], message: string) {
  if (!isGeminiConfigured()) {
    throw new Error("GEMINI_API_KEY environment variable is not configured on the server.");
  }

  const systemInstruction = `You are FounderOS AI Mentor, a friendly and simple startup coach.
Your absolute primary duty is to explain business in simple everyday words. NEVER use complex jargon, difficult acronyms, or corporate slang.
If you talk about marketing, funding, cofounder shares, or products, explain them using simple analogies that a teenager or absolute beginner can easily understand.
Keep your sentences short, friendly, encouraging, and highly practical. Always use simple bullet points and bold text to break up your answer, and recommend exactly 1-2 easy actions the user can take next.`;

  const chat = ai.chats.create({
    model: "gemini-3.5-flash",
    config: {
      systemInstruction,
    },
  });

  // Load previous messages to hydrate chat context
  // The official SDK uses a history list of type { role: string; parts: { text: string }[] } or similar, but with chats we can also set history or send consecutive messages.
  // Wait, let's see how chat history is hydrated in the official SDK.
  // We can also just send a single query with the previous history formatted inside a prompt, which is extremely reliable and prevents chat state hydration issues!
  // Let's formulate a direct chat prompt incorporating history to ensure perfect context retention:
  
  let formattedPrompt = "";
  if (history && history.length > 0) {
    formattedPrompt += "Conversation History:\n";
    for (const msg of history) {
      const sender = msg.role === "user" ? "Founder" : "OS AI Mentor";
      formattedPrompt += `${sender}: ${msg.content}\n`;
    }
    formattedPrompt += "\n";
  }
  formattedPrompt += `New message from Founder: ${message}\nOS AI Mentor:`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: formattedPrompt,
    config: {
      systemInstruction,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response text returned from AI Mentor");
  }

  return text.trim();
}
