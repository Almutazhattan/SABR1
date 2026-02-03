

import { GoogleGenAI, Type } from "@google/genai";
import { CaseAnalysis, Roadmap, Person } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const personSchema = {
  type: Type.OBJECT,
  properties: {
    identified: { type: Type.BOOLEAN },
    name: { type: Type.STRING },
    role: { type: Type.STRING },
    biography: { type: Type.STRING },
    photoUrl: { type: Type.STRING },
    confidence: { type: Type.NUMBER, description: "Confidence score from 0.0 to 1.0" },
  },
  required: ["identified", "name", "role", "biography", "photoUrl", "confidence"],
};

const caseAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        mainTopic: { type: Type.STRING },
        summary: { type: Type.STRING },
        persons: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    role: { type: Type.STRING },
                    relevance: { type: Type.NUMBER, description: "Relevance score from 0 to 100" },
                },
                required: ["name", "role", "relevance"],
            },
        },
        organizations: { type: Type.ARRAY, items: { type: Type.STRING } },
        locations: { type: Type.ARRAY, items: { type: Type.STRING } },
        dates: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    date: { type: Type.STRING },
                    event: { type: Type.STRING },
                },
                required: ["date", "event"],
            },
        },
        themes: { type: Type.ARRAY, items: { type: Type.STRING } },
        keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestedAngles: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
     required: ["mainTopic", "summary", "persons", "organizations", "locations", "dates", "themes", "keywords", "suggestedAngles"],
};

const roadmapSchema = {
    type: Type.OBJECT,
    properties: {
        angles: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    priority: { type: Type.STRING, enum: ["high", "medium", "low"] },
                },
                required: ["title", "description", "priority"],
            },
        },
        questions: {
            type: Type.OBJECT,
            properties: {
                general: { type: Type.ARRAY, items: { type: Type.STRING } },
                provocative: { type: Type.ARRAY, items: { type: Type.STRING } },
                deep: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["general", "provocative", "deep"],
        },
        script: {
            type: Type.OBJECT,
            properties: {
                intro: { type: Type.STRING },
                body: { type: Type.STRING },
                conclusion: { type: Type.STRING },
            },
            required: ["intro", "body", "conclusion"],
        },
        sources: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ["angles", "questions", "script", "sources"],
};

export const analyzeCase = async (description: string): Promise<CaseAnalysis> => {
  const prompt = `أنت محلل استقصائي خبير. قم بتحليل وصف القضية التالي واستخرج المعلومات الأساسية بناءً على المخطط المحدد. استخدم بحث Google للعثور على مصادر موثوقة لدعم تحليلك. النص: "${description}"`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
        responseMimeType: "application/json",
        responseSchema: caseAnalysisSchema,
        tools: [{googleSearch: {}}],
    },
  });

  const analysis = JSON.parse(response.text) as CaseAnalysis;
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if(groundingChunks) {
    analysis.groundingSources = groundingChunks.map((chunk: any) => ({
      title: chunk.web.title,
      uri: chunk.web.uri,
    }));
  }
  return analysis;
};

export const generateInvestigationRoadmap = async (context: string, personNames: string[]): Promise<Roadmap> => {
    const prompt = `بصفتك صحفي استقصائي محترف، قم بإنشاء خارطة طريق تحقيق مفصلة بناءً على السياق التالي المتعلق بـ "${context}" والشخصيات الرئيسية المتورطة: ${personNames.join(', ')}. يجب أن تتبع الخارطة المخطط المحدد بدقة.`;
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: roadmapSchema,
        },
    });
    return JSON.parse(response.text) as Roadmap;
};


export const identifyPersonByName = async (name: string): Promise<any> => {
  const prompt = `ابحث عن معلومات حول شخصية اسمها "${name}". قدم لي ملخصًا عن هويتهم ودورهم وسيرتهم الذاتية ورابطًا لصورة شخصية واضحة لهم. استخدم بحث Google للعثور على أحدث المعلومات وأكثرها دقة. أجب بتنسيق JSON بناءً على المخطط المحدد.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
        responseMimeType: "application/json",
        responseSchema: personSchema,
        tools: [{googleSearch: {}}],
    },
  });
  return JSON.parse(response.text);
};

const briefingSchema = {
    type: Type.OBJECT,
    properties: {
        script: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A sentence-by-sentence script for an audio briefing."
        }
    },
    required: ["script"]
};

export const generateBriefing = async (summary: string): Promise<string[]> => {
    const prompt = `بصفتك محلل استخباراتي، قم بإنشاء نص موجز ومباشر لإحاطة صوتية، مقسمًا إلى جمل قصيرة وواضحة. كل جملة يجب أن تكون عنصرًا منفصلاً في مصفوفة JSON. يجب أن يلخص النص النقاط الرئيسية من الملخص التالي: "${summary}"`;
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: briefingSchema,
        },
    });
    const result = JSON.parse(response.text);
    return result.script;
};

const relationshipSchema = {
  type: Type.OBJECT,
  properties: {
    connections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          person1: { type: Type.STRING },
          person2: { type: Type.STRING },
          relationship: { type: Type.STRING, description: "وصف طبيعة العلاقة بين الشخصين." },
          evidence: { type: Type.STRING, description: "دليل موجز أو سبب لهذا الارتباط." }
        },
        required: ["person1", "person2", "relationship", "evidence"]
      }
    }
  },
  required: ["connections"]
};

export const analyzeRelationships = async (context: string, persons: { name: string; role: string }[]): Promise<{ connections: { person1: string, person2: string, relationship: string, evidence: string }[] }> => {
    const personList = persons.map(p => p.name).join(', ');
    const prompt = `بناءً على سياق القضية التالي، قم بتحليل العلاقات المحتملة بين الأفراد المذكورين. لكل زوج من الأفراد الذين قد يكون لديهم ارتباط، صف طبيعة علاقتهما مع تقديم دليل موجز.
    السياق: "${context}"
    الأشخاص: ${personList}`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: relationshipSchema,
        },
    });
    return JSON.parse(response.text);
};
