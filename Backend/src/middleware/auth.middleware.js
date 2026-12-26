const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const tokenBlackListModel = require("../models/blackList.model");

async function authMiddleware(req, res, next) {

    // Step 1: Get token from cookies or Authorization header
    const token =
        req.cookies?.token ||
        req.headers.authorization?.split(" ")[1];

    // Step 2: Check token availability
    if (!token) {
        return res.status(401).json({
            message: "Unauthorized access, token is missing"
        });
    }

    const isBlackListed = await tokenBlackListModel.findOne({token});
    if(isBlackListed){
        return res.status(401).json({
            message:"Unauthorized access,token is invalid"
        })
    }

    try {

        // Step 3: Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Step 4: Find user in database
        const user = await userModel.findById(decoded.userId);

        // Step 5: Check whether user exists
        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        // Step 6: Store user in request
        req.user = user;

        // Step 7: Move to next middleware/controller
        return next();

    } catch (err) {

        return res.status(401).json({
            message: "Unauthorized access, token is invalid"
        });

    }
}

async function authSystemUserMiddleware(req,res,next){
    // Step 1: Get token from cookies or Authorization header
    const token =
        req.cookies?.token ||
        req.headers.authorization?.split(" ")[1];

    // Step 2: Check token availability
    if (!token) {
        return res.status(401).json({
            message: "Unauthorized access, token is missing"
        });
    }

    const isBlackListed = await tokenBlackListModel.findOne({token});
    if(isBlackListed){
        return res.status(401).json({
            message:"Unauthorized access,token is invalid"
        })
    }

    try {

        // Step 3: Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Step 4: Find user in database
        const user = await userModel.findById(decoded.userId).select("+systemUser");
        if(!user.systemUser){
            return res.status(403).json({
                message:"forbidden access, not a system user"
            })
        }

        // Step 5: Store user in request
        req.user = user;

        // Step 6: Move to next middleware/controller
        return next();

    } catch (err) {

        return res.status(401).json({
            message: "Unauthorized access, token is invalid"
        });

    }
}


module.exports = {
    authMiddleware,
    authSystemUserMiddleware
};