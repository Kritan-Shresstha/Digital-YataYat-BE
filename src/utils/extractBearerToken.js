const extractBearerToken = (authorization) => {
    if (!authorization) {
        return null;
    }

    const [type, token] = authorization.trim().split(/\s+/);

    if (type !== 'Bearer' || !token) {
        return null;
    }

    return token;
};




module.exports = extractBearerToken