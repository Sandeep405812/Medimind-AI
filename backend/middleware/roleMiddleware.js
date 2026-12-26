
const roleMiddleware = (...allowedRoles) => {

    return (req, res, next) => {

        // Check user authentication
        if (!req.user) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        // Check user role
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied. You don't have permission."
            });
        }

        // Permission granted
        next();
    };
};

module.exports = roleMiddleware;
