const jwt = require('jsonwebtoken');

const JWT_SECRET = 'secret_key';

module.exports = function (roles) {
    return function (req, res, next) {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        if (!token) return res.status(401).json({ error: 'No token provided' });
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            if (roles && !roles.includes(decoded.role)) {
                return res.status(403).json({ error: 'Access denied' });
            }
            req.user = decoded;
            next();
        } catch (error) {
            res.status(401).json({ error: 'Invalid token' });
        }
    };
};