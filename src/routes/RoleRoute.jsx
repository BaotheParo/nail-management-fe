const RoleRoute = ({ allowedRoles, children }) => {
    // No authentication required - just render children
    return children;
};

export default RoleRoute;
