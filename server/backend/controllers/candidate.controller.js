import { prisma } from "../lib/prisma.js";
import { Groq } from 'groq-sdk';
import OpenAI from "openai";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export const getCandidate = async (req, res) => {
    const { batch_id, candidate_id } = req.params;
    try {
        // fetch candidate from database using batch_id and candidate_id
        const candidate = await prisma.resume.findFirst({
            where: {
                resume_id: candidate_id,
                batch_id: batch_id
            }
        })
        if (!candidate) {
            return res.status(404).json({
                message: "Candidate not found"
            })
        }
        return res.status(200).json({
            message: "Candidate fetched successfully",
            candidate: candidate
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

export const updateCandidate = async (req, res) => {
    const { batch_id, candidate_id } = req.params;
    const { name, phone, status, score, note } = req.body;
    try {
        // update candidate in database using batch_id and candidate_id
        const candidate = await prisma.resume.updateMany({
            where: {
                resume_id: candidate_id,
                batch_id: batch_id
            },
            data: {
                name: name,
                phone: phone,
                status: status,
                score: score,
                note: note
            }
        })
        if (candidate.count === 0) {
            return res.status(404).json({
                message: "Candidate not found"
            })
        }
        return res.status(200).json({
            message: "Candidate updated successfully",
            candidate: candidate
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

export const deleteCandidate = async (req, res) => {
    const { batch_id, candidate_id } = req.params;
    try {
        // delete candidate from database using batch_id and candidate_id
        const candidate = await prisma.resume.deleteMany({
            where: {
                resume_id: candidate_id,
                batch_id: batch_id
            }
        })
        if (candidate.count === 0) {
            return res.status(404).json({
                message: "Candidate not found"
            })
        }
        return res.status(200).json({
            message: "Candidate deleted successfully",
            candidate: candidate
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

export const topicSuggestion = async (req, res) => {
    const { skills, claims } = req.body;
    const sentences = skills.push(...claims);
    try {
        const topics = await fetch(`http://127.0.0.1:8000/embed-search`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ sentences })
        })
        const data = await topics.json();
        return res.status(200).json({
            message: "Topics fetched successfully",
            topics: data.topics
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}


export const generateQuestionnaire = async (req, res) => {
    const { graph } = req.body;

    try {
        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "system",
                    content: `
You are an HR assistant.

Generate interview questions based on the candidate skill graph.

Rules:
- Return ONLY valid JSON
- Do not include explanations
- Do not include markdown
- Each topic must come from the graph
- Generate at least 3 questions for every topic in the graph.
- Do not return an empty array.

JSON format:
{
  "questions":[
  
        "topic":[
            {
                "difficulty":"easy|medium|hard",
                "question":"string"
            }
        ]
  ]
}
`
                },
                {
                    role: "user",
                    content: JSON.stringify({
                        instruction: "Generate interview questions from this skill graph",
                        skill_graph: graph
                    })
                }
            ]
        });

        const questionnaire = JSON.parse(response.choices[0].message.content);

        return res.status(200).json({
            message: "Questionnaire generated successfully",
            questionnaire
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};