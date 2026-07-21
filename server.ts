import express from "express";
import path from "path";
import bcrypt from "bcryptjs";
import { createServer as createViteServer } from "vite";
import { db } from "./src/server/db.js";
import { authenticateToken, generateToken, AuthenticatedRequest } from "./src/server/middleware.js";
import { generateModuleAnalysis, chatWithMentor, isGeminiConfigured } from "./src/server/gemini.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json());

  // ----------------------------------------------------
  // AUTHENTICATION ENDPOINTS
  // ----------------------------------------------------

  // Sign up
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { full_name, email, password, confirm_password } = req.body;

      if (!full_name || !email || !password || !confirm_password) {
        return res.status(400).json({ error: "All fields are required." });
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Please provide a valid email address (e.g., name@domain.com)." });
      }

      if (password !== confirm_password) {
        return res.status(400).json({ error: "Passwords do not match." });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters long." });
      }

      // Check unique email
      const existingUser = await db.users.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          error: "An account with this email already exists. Please log in."
        });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      // Create user
      const newUser = await db.users.create({
        full_name,
        email,
        password_hash
      });

      // Generate JWT
      const token = generateToken({
        id: newUser.id,
        email: newUser.email,
        full_name: newUser.full_name
      });

      res.status(201).json({
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          full_name: newUser.full_name
        }
      });
    } catch (err: any) {
      console.error("Signup error:", err);
      res.status(500).json({ error: "Server error during registration." });
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      const user = await db.users.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      // Generate JWT
      const token = generateToken({
        id: user.id,
        email: user.email,
        full_name: user.full_name
      });

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name
        }
      });
    } catch (err: any) {
      console.error("Login error:", err);
      res.status(500).json({ error: "Server error during login." });
    }
  });

  // Verify / Get current user session
  app.get("/api/auth/me", authenticateToken as any, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const user = await db.users.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ error: "User no longer exists" });
      }
      res.json({
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name
        }
      });
    } catch (err: any) {
      console.error("Session verification error:", err);
      res.status(500).json({ error: "Server error checking session." });
    }
  });


  // ----------------------------------------------------
  // REPORTS CRUD ENDPOINTS
  // ----------------------------------------------------

  // Get user's report history
  app.get("/api/reports", authenticateToken as any, async (req: AuthenticatedRequest, res) => {
    try {
      const reports = await db.reports.findMany(req.user!.id);
      // Return reports sorted by updated_at descending
      reports.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
      res.json(reports);
    } catch (err) {
      res.status(500).json({ error: "Failed to retrieve reports." });
    }
  });

  // Save / Create a report manually
  app.post("/api/reports", authenticateToken as any, async (req: AuthenticatedRequest, res) => {
    try {
      const { title, business_name, industry, prompt, report_json } = req.body;
      if (!title || !business_name || !report_json) {
        return res.status(400).json({ error: "Title, Business Name, and Report data are required." });
      }

      const report = await db.reports.create({
        user_id: req.user!.id,
        title,
        business_name,
        industry: industry || "General",
        prompt: prompt || "",
        report_json
      });

      res.status(201).json(report);
    } catch (err) {
      res.status(500).json({ error: "Failed to save report." });
    }
  });

  // Update a report (Title, Is Favorite, or report_json)
  app.put("/api/reports/:id", authenticateToken as any, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { title, is_favorite, report_json } = req.body;

      const report = await db.reports.findById(id);
      if (!report) {
        return res.status(404).json({ error: "Report not found." });
      }

      if (report.user_id !== req.user!.id) {
        return res.status(403).json({ error: "Unauthorized access to report." });
      }

      const updated = await db.reports.update(id, {
        ...(title !== undefined && { title }),
        ...(is_favorite !== undefined && { is_favorite }),
        ...(report_json !== undefined && { report_json })
      });

      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: "Failed to update report." });
    }
  });

  // Duplicate a report
  app.post("/api/reports/:id/duplicate", authenticateToken as any, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const report = await db.reports.findById(id);
      if (!report) {
        return res.status(404).json({ error: "Report not found." });
      }

      if (report.user_id !== req.user!.id) {
        return res.status(403).json({ error: "Unauthorized access to report." });
      }

      const duplicated = await db.reports.duplicate(id);
      res.json(duplicated);
    } catch (err) {
      res.status(500).json({ error: "Failed to duplicate report." });
    }
  });

  // Delete a report
  app.delete("/api/reports/:id", authenticateToken as any, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const report = await db.reports.findById(id);
      if (!report) {
        return res.status(404).json({ error: "Report not found." });
      }

      if (report.user_id !== req.user!.id) {
        return res.status(403).json({ error: "Unauthorized access to report." });
      }

      await db.reports.delete(id);
      res.json({ message: "Report deleted successfully.", id });
    } catch (err) {
      res.status(500).json({ error: "Failed to delete report." });
    }
  });


  // ----------------------------------------------------
  // CHAT (AI MENTOR) ENDPOINTS
  // ----------------------------------------------------

  // Get chat history
  app.get("/api/chats", authenticateToken as any, async (req: AuthenticatedRequest, res) => {
    try {
      const history = await db.chats.getHistory(req.user!.id);
      res.json(history);
    } catch (err) {
      res.status(500).json({ error: "Failed to retrieve chat history." });
    }
  });

  // Send a message and generate AI response
  app.post("/api/chats", authenticateToken as any, async (req: AuthenticatedRequest, res) => {
    try {
      const { message } = req.body;
      if (!message || message.trim() === "") {
        return res.status(400).json({ error: "Message is required." });
      }

      const userId = req.user!.id;

      // Check if API key is configured
      if (!isGeminiConfigured()) {
        return res.status(500).json({
          error: "Gemini API is not configured on the server. Please add GEMINI_API_KEY to your secrets."
        });
      }

      // Get current chat history
      const history = await db.chats.getHistory(userId);
      const cleanHistory = history.map((h) => ({
        role: h.role,
        content: h.content
      }));

      // Save user message
      const userMsg = await db.chats.create(userId, "user", message);

      // Call Gemini mentor
      const aiResponseText = await chatWithMentor(cleanHistory, message);

      // Save AI message
      const aiMsg = await db.chats.create(userId, "model", aiResponseText);

      res.json({
        userMessage: userMsg,
        aiMessage: aiMsg
      });
    } catch (err: any) {
      console.error("AI Mentor error:", err);
      res.status(500).json({ error: err.message || "Failed to generate response from mentor." });
    }
  });

  // Clear chat history
  app.delete("/api/chats", authenticateToken as any, async (req: AuthenticatedRequest, res) => {
    try {
      await db.chats.clearHistory(req.user!.id);
      res.json({ message: "Chat history cleared successfully." });
    } catch (err) {
      res.status(500).json({ error: "Failed to clear chat history." });
    }
  });


  // ----------------------------------------------------
  // AI GENERATOR ENDPOINTS (AUTOMATICALLY SAVES REPORTS)
  // ----------------------------------------------------
  app.post("/api/generate/:module", authenticateToken as any, async (req: AuthenticatedRequest, res) => {
    try {
      const { module } = req.params;
      const inputs = req.body;

      if (!isGeminiConfigured()) {
        return res.status(500).json({
          error: "Gemini API is not configured on the server. Please add GEMINI_API_KEY in the Secrets settings."
        });
      }

      // Map module types to beautiful readable titles
      const moduleTitles: { [key: string]: string } = {
        validator: "Idea Validation Report",
        swot: "SWOT Strategic Assessment",
        roadmap: "Startup Execution Roadmap",
        marketing: "Omnichannel Launch Marketing Plan",
        pricing: "Startup Pricing Strategy Brief",
        persona: "Customer Persona Profile",
        risk: "Security & Risk Analysis",
        competitor: "Competitive Landscape Overview",
        pitch: "VC Pitch Deck Feedback & Scorecard",
      };

      const titleSuffix = moduleTitles[module] || "Strategic Analysis";
      const businessName = inputs.business_name || inputs.pitch?.substring(0, 20) || "My Startup";
      const industry = inputs.industry || "General";
      const reportTitle = `${businessName} — ${titleSuffix}`;

      // Generate analysis from Gemini
      const reportData = await generateModuleAnalysis(module, inputs);

      // AUTOMATICALLY SAVE the generated report to database history
      const savedReport = await db.reports.create({
        user_id: req.user!.id,
        title: reportTitle,
        business_name: businessName,
        industry: industry,
        prompt: `Generated via FounderOS ${titleSuffix} with inputs: ${JSON.stringify(inputs)}`,
        report_json: reportData
      });

      res.json(savedReport);
    } catch (err: any) {
      console.error("AI Generation failed:", err);
      res.status(500).json({ error: err.message || "AI Analysis generation failed." });
    }
  });


  // ----------------------------------------------------
  // VITE DEV SERVER OR STATIC SERVING MIDDLEWARE
  // ----------------------------------------------------
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Mounted Vite middleware in Development mode.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from dist/.");
  }

  // Bind to port 3000 and 0.0.0.0
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FounderOS AI Full-stack Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start full-stack server:", err);
});
