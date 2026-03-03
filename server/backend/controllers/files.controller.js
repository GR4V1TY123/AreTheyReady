import { Queue } from 'bullmq';
const myQueue = new Queue('fileQueue');

export const uploadFile = async (req, res) => {
    const jobs = req.files;
    const { batch_id } = req.params

    try {
        // add file to process and upload to cloudinary
        await myQueue.addBulk(jobs.map(file => ({
            name: file.originalname,
            data: {
                fileName: file.filename,
                batch_id: batch_id
            },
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

