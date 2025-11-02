const express = require('express');
const cors = require('cors');
const connectToMongoDB = require('./connect');
const urlRouter = require('./routes/url');
const app = express();
const PORT = 8000;
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/url', urlRouter);
connectToMongoDB();
app.listen(PORT, () => {
    console.log(`Server started at port ${PORT}`);
});
