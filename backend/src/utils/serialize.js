// Strip internal fields before sending to clients.
exports.publicUser = ({ passwordHash, ...rest }) => rest;
