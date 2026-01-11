const adminMiddleware = (req, res, next) => {
  console.log("Inside Admin Middleware");

  // payload comes from jwtMiddleware
  if (!req.payload) {
    return res.status(401).json("Unauthorized access");
  }

  if (req.payload.role === "admin") {
    next(); // allow admin
  } else {
    return res.status(403).json("Admin access only");
  }
};

module.exports = adminMiddleware;
