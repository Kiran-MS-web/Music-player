const jwt = require("jsonwebtoken");

function getToken(req) {
    if (req.cookies && req.cookies.token) {
        return req.cookies.token;
    }
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
        return req.headers.authorization.split(" ")[1];
    }
    return null;
}

// Authenticates any logged in user (listener or artist)
async function authRequired(req, res, next) {
    const token = getToken(req);

    if (!token) {
        return res.status(401).json({ message: "Unauthorized - No token provided" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        console.error("Auth error:", err.message);
        return res.status(401).json({ message: "Unauthorized - Invalid or expired token" });
    }
}

// Authenticates only artists
async function authArtist(req, res, next) {
    const token = getToken(req);

    if (!token) {
        return res.status(401).json({ message: "Unauthorized - No token provided" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "artist") {
            return res.status(403).json({ message: "Forbidden - Artist role required" });
        }

        req.user = decoded;
        next();
    } catch (err) {
        console.error("Auth error:", err.message);
        return res.status(401).json({ message: "Unauthorized - Invalid or expired token" });
    }
}

// Backward compatibility alias
const authUser = authRequired;

module.exports = { authRequired, authArtist, authUser };