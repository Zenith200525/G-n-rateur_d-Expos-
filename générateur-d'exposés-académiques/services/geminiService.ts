import { GoogleGenAI } from "@google/genai";

// IMPORTANT: The API key must be set in your environment variables.
// For example, in a Vite/Create React App project, create a .env.local file:
// VITE_API_KEY=YOUR_API_KEY_HERE
// And access it with import.meta.env.VITE_API_KEY. For this example, we assume it is in process.env.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY is not set. Please provide it in your environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateAcademicPresentation = async (topic: string): Promise<string> => {
  const model = 'gemini-2.5-flash';
  
  const prompt = `
En tant que rédacteur académique expert, votre tâche est de générer un exposé formel et structuré sur le sujet suivant : "${topic}".

Votre mission est de suivre les règles ci-dessous avec une précision absolue. Toute déviation rendra le résultat inutilisable.

**RÈGLES IMPÉRATIVES DE STRUCTURE ET DE LONGUEUR**

1.  **Introduction (\`## Introduction\`)**
    *   **Contenu** : Un seul paragraphe concis (10 lignes maximum). Doit présenter l'amorce, le contexte, la problématique et le plan.
    *   **Saut de page** : Immédiatement après, insérer \`---PAGE BREAK---\`.

2.  **Développement (Deux Parties)**
    *   Vous devez créer **exactement deux** grandes parties (ex: \`## Partie I : Titre\`).
    *   Chaque grande partie doit contenir **exactement deux** sous-parties (ex: \`### A. Sous-titre\` et \`### B. Sous-titre\`).
    *   **RÈGLE CRUCIALE - CONTENU** : Le contenu de chaque sous-partie (\`###\`) doit consister en **UN SEUL PARAGRAPHE** de 10 à 12 lignes.
    *   **RÈGLE CRUCIALE - MISE EN PAGE** : Les deux sous-parties (A et B) d'une même partie doivent apparaître ensemble sur la même page. Pour cela, vous insérerez la ligne exacte \`---PAGE BREAK---\` **UNIQUEMENT APRÈS LA DEUXIÈME SOUS-PARTIE (B)** de chaque grande partie. N'insérez PAS de saut de page entre A et B.

3.  **Conclusion (\`## Conclusion\`)**
    *   **Contenu** : Un seul paragraphe concis (10 lignes maximum). Doit synthétiser, répondre à la problématique et proposer une ouverture.
    *   **Saut de page** : Immédiatement après, insérer \`---PAGE BREAK---\`.

4.  **Bibliographie (\`## Bibliographie\`)**
    *   **Contenu** : Une liste de sources pertinentes avec des URL complètes.

**RÈGLES IMPÉRATIVES DE STYLE**

*   **PAS D'ASTÉRISQUES** : Le texte doit être brut. N'utilisez JAMAIS \`*\` ou \`_\` pour le formatage.
*   **Langue** : Français, vocabulaire soutenu et objectif.
*   **Sources** : Uniquement académiques ou institutionnelles.

**Exemple de flux de sortie attendu :**
## Introduction
[Un seul paragraphe de 10 lignes max]
---PAGE BREAK---
## Partie I : Titre
### A. Sous-titre
[UN SEUL paragraphe de 10-12 lignes]
### B. Sous-titre
[UN SEUL paragraphe de 10-12 lignes]
---PAGE BREAK---
## Partie II : Titre
### A. Sous-titre
[UN SEUL paragraphe de 10-12 lignes]
### B. Sous-titre
[UN SEUL paragraphe de 10-12 lignes]
---PAGE BREAK---
## Conclusion
[Un seul paragraphe de 10 lignes max]
---PAGE BREAK---
## Bibliographie
[Liste des sources]
`;

  try {
    const response = await ai.models.generateContent({
        model,
        contents: prompt
    });
    // Post-traitement pour enlever les astérisques au cas où l'IA en laisserait
    const cleanedText = response.text.replace(/\*/g, '');
    return cleanedText;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate content from Gemini API.");
  }
};