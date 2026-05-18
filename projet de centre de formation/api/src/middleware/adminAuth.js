
export const requireAdminAuth = (req, res, next) => {
  if (req.session && req.session.admin) {
    return next();
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
  
  }

  return res.status(401).json({
    error: "Admin authentication required",
  });
};
