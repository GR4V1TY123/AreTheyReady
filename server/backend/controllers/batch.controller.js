// get batches
// add new batch
// delete batch

import { prisma } from "../lib/prisma.js";

export const fetchBatches = async (req, res) => {
    const {user_id} = req.user;
    console.log(user_id);
    
    try {
        const batches = await prisma.batch.findMany({
            where: { user_id: user_id },
            include: {
                _count: {
                    select: { resumes: true }
                }
            }
        })
        console.log(batches);
        return res.status(200).json({
            message: "Fetched batches successfully",
            batches: batches
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

export const getBatch = async (req, res) => {
    const { batch_id } = req.params;
    const { user_id } = req.user;
    try {
        const batch = await prisma.batch.findFirst({
            where: { batch_id: batch_id, user_id: user_id },
            include: {
                resumes: true 
            }
        })
        if (!batch) {
            return res.status(404).json({
                message: "Batch not found"
            })
        }   
        return res.status(200).json({
            message: "Fetched batch successfully",
            batch: batch
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

export const addBatch = async (req, res) => {
    const { name, description, capacity, note, selectedSkills } = req.body
    const {user_id} = req.user
    console.log(user_id);

    try {
        if (!name || !description || !capacity) {
            return res.status(400).json({
                message: "Invalid Input"
            })
        }
        const newBatch = await prisma.batch.create({
            data: {
                batchName: name, 
                description, 
                capacity, 
                user_id: user_id,
                note: note,
                requiredSkills: selectedSkills
            }
        })
        console.log(newBatch);
        return res.status(201).json({
            message: "Created batch",
            batch: newBatch
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

export const deleteBatch = async (req, res) => {
    const {batch_id} = req.body
    const {user_id} = req.user
    if (!batch_id) {
        return res.status(404).json({
            message: "Batch not found"
        })
    }
    try {
        const batch = await prisma.batch.findFirst({
            where: {
                batch_id: batch_id,
                user_id: user_id
            }
        })
        if(!batch){
            return res.status(404).json({
                message: "Batch not found"
            })
        }
        const DeletedBatch = await prisma.batch.delete({
            where: {
                batch_id: batch.batch_id,
            }
        })
        return res.status(200).json({
            message: "Deleted batch successfully"
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}