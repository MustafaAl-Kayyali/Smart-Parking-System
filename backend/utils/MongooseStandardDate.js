const MongooseStandardDate = {
    type: Date,
    get: (val) => (val ? val.toISOString() : null),
};

module.exports = { MongooseStandardDate };
