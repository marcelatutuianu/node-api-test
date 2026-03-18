const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware to parse JSON request bodies
app.use(express.json());

// Ensure the data file exists, if not create it with an empty array
if (!fs.existsSync(DATA_FILE)) {
    console.log(`Creating initial data file at ${DATA_FILE}`);
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

// Helper function to read data
const readData = () => {
    try {
        const rawData = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(rawData);
    } catch (error) {
        console.error('Error reading data file:', error);
        return [];
    }
};

// Helper function to write data
const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error writing to data file:', error);
        throw error;
    }
};

// --- ROUTES ---

// 1. GET /api/data - Retrieve all stored data
app.get('/api/data', (req, res) => {
    try {
        const data = readData();
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve data' });
    }
});

// 2. POST /api/data - Receive new data and store it
app.post('/api/data', (req, res) => {
    const incomingData = req.body;

    // Basic validation to ensure we received some data
    if (!incomingData || Object.keys(incomingData).length === 0) {
        return res.status(400).json({ error: 'No data provided in request body' });
    }

    try {
        const currentData = readData();
        
        // Add metadata like a unique ID and timestamp
        const newEntry = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            ...incomingData
        };

        // Append to existing data
        currentData.push(newEntry);

        // Save back to file
        writeData(currentData);

        res.status(201).json({ 
            message: 'Data successfully stored', 
            entry: newEntry 
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to store data' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running!`);
    console.log(`- API Endpoint (GET/POST): http://localhost:${PORT}/api/data`);
    console.log(`- Data saved to: ${DATA_FILE}`);
});
