const jwt = require("jsonwebtoken");


// Create Access Token (given to the user after a successful sign in)
module.exports.createAccessToken = (user) => {
    const payload = {
        id: user._id,
        email: user.email
    };

    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });
};


// Verify Token (middleware that protects routes)
// Expects the header: Authorization: Bearer <token>
module.exports.verify = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.send({
            code: 401,
            message: "Access denied. Please sign in."
        });
    }

    const token = authHeader.slice(7);

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.send({
                code: 401,
                message: "Your session is invalid or has expired. Please sign in again."
            });
        }

        // Makes the signed-in user's id and email available to the routes
        req.user = decoded;
        next();
    });
};
