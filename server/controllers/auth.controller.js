import bcrypt from "bcrypt";

export const signIn = async(req, res)=>{
    const {username, email, password} = req.body;
    let usernameRegex = /^[a-z][a-z0-9._]{2,19}$/;
    let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    let passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,64}$/
    if(!usernameRegex.test(username) || !passwordRegex.test(password) || !emailRegex.test(email)){
        return res.status(400).json({
            message: "Insufficient Data"
        })
    }

    const hashedPassword = bcrypt.hash(password, 20)

    const user = await prisma

}