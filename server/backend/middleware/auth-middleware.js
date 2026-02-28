import jwt from "jsonwebtoken";

export const verifyJwt = async (req, res, next) => {
    const token = req.cookies?.token;
    if (!token) {
        return res.status(403).json({
            message: "Token is missing"
        })
    }
    try {
        const decode = jwt.verify(token, "MYSPECIALSECRET");
        req.user = decode
        console.log(decode);
        
        next();
    } catch (error) {
        console.log(error);
        return res.status(403).json({
            message: "Invalid Token"
        })
    }
}