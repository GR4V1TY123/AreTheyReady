import multer from "multer"
import path from "path";

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/")
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const baseName = path.basename(file.originalname, ext);
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const safeFileName = `${baseName}-${uniqueSuffix}${ext}`;
        cb(null, safeFileName);
    }
});

export const upload = multer({
    storage,
    limits: {
        files: 15,
        fileSize: 10 * 1024 * 1024,
    },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith("image/") &&
            !file.mimetype.startsWith("application/")) {
            return cb(new Error("Invalid file type"), false);
        }
        cb(null, true);
    }
});