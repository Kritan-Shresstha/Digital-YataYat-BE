const parseExpireDays = (value) => {
    const match = value.match(/^(\d+)d$/);

    if (!match) {
        throw new Error(`Invalid expiration format: ${value}`);
    }

    return Number(match[1]);
};



module.exports = { parseExpireDays }