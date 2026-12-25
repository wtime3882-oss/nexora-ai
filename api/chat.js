import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { prompt, mode, tool, imageBase64, mimeType } = req.body;
    const contents = [];

    if (imageBase64 && mimeType) {
      contents.push({
        inlineData: {
          data: imageBase64,
          mimeType: mimeType
        }
      });
    }

    let systemPrompt = "आप Nexora AI हैं। किसी भी सवाल का जवाब देने से पहले हमेशा Google Search का उपयोग करके इंटरनेट और मीडिया से ताज़ा और सही जानकारी लें। ";

    if (tool === 'video') {
      systemPrompt += mode === 'premium'
        ? "यूज़र के विषय पर एक पूरी प्रोफेशनल वीडियो स्क्रिप्ट, सीन-बाय-सीन विजुअल विवरण, और वॉइसओवर गाइड तैयार करें।"
        : "यूज़र के विषय पर एक छोटा 15-सेकंड का शॉर्ट वीडियो आइडिया और स्क्रिप्ट लिखें।";
    } else if (tool === 'idea') {
      systemPrompt += mode === 'premium'
        ? "यूज़र को 10 बेहतरीन और नए आइडिया दें, साथ में उन्हें शुरू करने का पूरा प्लान और मार्केटिंग तरीका भी समझाएं।"
        : "यूज़र को 3 सरल और तुरंत काम आने वाले आइडिया दें।";
    } else {
      systemPrompt += mode === 'premium'
        ? "बहुत गहराई से, विस्तारपूर्वक और हर पहलू को समझाते हुए प्रोफेशनल जवाब दें।"
        : "सरल, सटीक और संक्षिप्त भाषा में सीधा जवाब दें।";
    }

    contents.push(prompt || "इस शेयर की गई इमेज को ध्यान से देखें और इसके बारे में पूरी जानकारी दें।");

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: systemPrompt
      }
    });

    res.status(200).json({ reply: response.text });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Nexora AI से जवाब प्राप्त करने में त्रुटि हुई। कृपया पुनः प्रयास करें।' });
  }
}
