const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // Grab the token from the request headers
    const token = req.header('Authorization');

    if (!token) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    try {
        // Tokens are usually sent as "Bearer <token>". This extracts just the token string.
        const tokenPart = token.startsWith('Bearer ') ? token.split(' ')[1] : token;

        // Verify the token using our secret key
        const verified = jwt.verify(tokenPart, process.env.JWT_SECRET);

        // Attach the verified payload (which includes the user ID) to the request object
        req.user = verified;

        // Move on to the controller
        next();
    } catch (error) {
        res.status(400).json({ message: 'Invalid token.' });
    }
};

module.exports = verifyToken;