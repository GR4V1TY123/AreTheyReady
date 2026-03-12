import { prisma } from "../lib/prisma.js";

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
        if(!candidate) {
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
        if(candidate.count === 0) {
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
        if(candidate.count === 0) {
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
