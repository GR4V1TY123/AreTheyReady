import { Queue } from 'bullmq';
const myQueue = new Queue('fileQueue');

export const uploadFile = async (req, res) => {
    const jobs = req.files;
    try {
        // add file to process and upload to cloudinary
        await myQueue.addBulk(jobs.map(file => ({
            name: file.originalname,
            data: { fileName: file.filename }
        })));
        return res.status(200).json({
            message: "Files uploaded successfully"
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}